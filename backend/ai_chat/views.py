import json
import uuid
from datetime import datetime
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.utils import timezone
from django.db.models import Count, Avg, Max, Min
from django.db.models.functions import TruncDate

from .models import (
    AIChatSession, AIChatMessage, UserPreferenceMemory,
    AIMoodEntry, AIRecommendationFeedback, AIAnalytics
)
from .service import (
    get_ai_response, get_mood_based_recommendations,
    get_therapist_recommendations, get_couple_family_recommendations,
    track_analytics
)
from users.models import WatchHistory, Watchlist, User
from movies.models import Movie


def get_user_context(user):
    """Build user context for AI recommendations"""
    # Get watch history
    watch_history = WatchHistory.objects.filter(user=user).order_by('-watched_at')[:20]
    history_movies = [wh.movie_id for wh in watch_history]
    
    # Get watchlist
    watchlist = Watchlist.objects.filter(user=user)
    watchlist_movies = [w.movie_id for w in watchlist]
    
    # Get user preferences
    favorite_genres = user.favorite_genres or []
    favorite_actors = user.favorite_actors or []
    preferred_language = user.preferred_language or 'English'
    ott_subscriptions = user.ott_subscriptions or []
    
    # Get user preference memory
    preference_memory = UserPreferenceMemory.objects.filter(user=user)
    preferences = {p.key: p.value for p in preference_memory}
    
    return {
        'watch_history': history_movies,
        'watchlist': watchlist_movies,
        'watchlist_count': len(watchlist_movies),
        'favorite_genres': favorite_genres,
        'favorite_actors': favorite_actors,
        'preferred_language': preferred_language,
        'ott_subscriptions': ott_subscriptions,
        'preferences': preferences
    }


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_session(request):
    """Create a new AI chat session"""
    session_id = str(uuid.uuid4())
    
    session = AIChatSession.objects.create(
        user=request.user,
        session_id=session_id,
        is_active=True
    )
    
    return Response({
        'session_id': session.session_id,
        'created_at': session.created_at,
        'message': 'Chat session created successfully'
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_sessions(request):
    """Get all chat sessions for the user"""
    sessions = AIChatSession.objects.filter(user=request.user)[:20]
    
    data = [{
        'id': s.id,
        'session_id': s.session_id,
        'detected_mood': s.detected_mood,
        'conversation_mode': s.conversation_mode,
        'created_at': s.created_at,
        'updated_at': s.updated_at,
        'is_active': s.is_active
    } for s in sessions]
    
    return Response(data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_session_messages(request, session_id):
    """Get all messages in a chat session"""
    try:
        session = AIChatSession.objects.get(session_id=session_id, user=request.user)
        messages = AIChatMessage.objects.filter(session=session)
        
        data = [{
            'id': m.id,
            'role': m.role,
            'content': m.content,
            'movie_recommendations': m.movie_recommendations,
            'mood_detected': m.mood_detected,
            'created_at': m.created_at
        } for m in messages]
        
        return Response(data)
    
    except AIChatSession.DoesNotExist:
        return Response({'error': 'Session not found'}, status=404)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_message(request):
    """Send a message and get AI response"""
    message = request.data.get('message', '').strip()
    session_id = request.data.get('session_id')
    mode = request.data.get('mode', 'normal')  # normal, couple, family, therapist
    
    if not message:
        return Response({'error': 'Message cannot be empty'}, status=400)
    
    # Get or create session
    if session_id:
        try:
            session = AIChatSession.objects.get(session_id=session_id, user=request.user)
        except AIChatSession.DoesNotExist:
            session = AIChatSession.objects.create(
                user=request.user,
                session_id=str(uuid.uuid4()),
                conversation_mode=mode
            )
    else:
        session = AIChatSession.objects.create(
            user=request.user,
            session_id=str(uuid.uuid4()),
            conversation_mode=mode
        )
    
    # Save user message
    user_message = AIChatMessage.objects.create(
        session=session,
        role='user',
        content=message
    )
    
    # Get user context
    user_context = get_user_context(request.user)
    
    # Get AI response
    start_time = datetime.now()
    ai_result = get_ai_response(request.user, session, message, user_context)
    response_time = (datetime.now() - start_time).total_seconds()
    
    # Save AI response
    ai_message = AIChatMessage.objects.create(
        session=session,
        role='assistant',
        content=ai_result['response'],
        movie_recommendations=ai_result.get('movie_recommendations', []),
        mood_detected=ai_result.get('mood_detected')
    )
    
    # Update session mood if detected
    if ai_result.get('mood_detected'):
        session.detected_mood = ai_result['mood_detected']
        session.save()
        
        # Log mood entry
        AIMoodEntry.objects.create(
            user=request.user,
            mood=ai_result['mood_detected'],
            context=message,
            movie_recommendations=ai_result.get('movie_recommendations', [])
        )
    
    # Track analytics
    track_analytics(
        message=message,
        mood=ai_result.get('mood_detected'),
        genres=ai_result.get('genres_detected', []),
        language=ai_result.get('language_detected', 'en')
    )
    
    # Update conversation count
    analytics, _ = AIAnalytics.objects.get_or_create(date=timezone.now().date())
    analytics.total_conversations += 1
    analytics.total_messages += 2
    analytics.avg_response_time = (
        (analytics.avg_response_time * (analytics.total_conversations - 1) + response_time)
        / analytics.total_conversations
    )
    analytics.save()
    
    return Response({
        'session_id': session.session_id,
        'message': {
            'id': ai_message.id,
            'role': 'assistant',
            'content': ai_message.content,
            'movie_recommendations': ai_message.movie_recommendations,
            'mood_detected': ai_message.mood_detected,
            'created_at': ai_message.created_at
        },
        'detected_mood': ai_result.get('mood_detected'),
        'language': ai_result.get('language_detected'),
        'intents': ai_result.get('intents', []),
        'response_time': response_time
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mood_recommendations(request):
    """Get mood-based recommendations directly"""
    mood = request.data.get('mood', '').strip()
    language = request.data.get('language', 'en')
    
    if not mood:
        return Response({'error': 'Mood is required'}, status=400)
    
    recommendations = get_mood_based_recommendations(mood, language)
    
    # Log mood entry
    AIMoodEntry.objects.create(
        user=request.user,
        mood=mood,
        context='Direct mood request'
    )
    
    return Response({
        'mood': mood,
        'recommendations': recommendations
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def therapist_recommendations(request):
    """Get therapist-mode recommendations"""
    category = request.data.get('category', '').strip()
    language = request.data.get('language', 'en')
    
    if not category:
        return Response({'error': 'Category is required'}, status=400)
    
    recommendations = get_therapist_recommendations(category, language)
    
    return Response({
        'category': category,
        'recommendations': recommendations
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def couple_family_recommendations(request):
    """Get couple/family mode recommendations"""
    mode = request.data.get('mode', '').strip()
    language = request.data.get('language', 'en')
    
    if not mode:
        return Response({'error': 'Mode is required'}, status=400)
    
    recommendations = get_couple_family_recommendations(mode, language)
    
    return Response({
        'mode': mode,
        'recommendations': recommendations
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def give_feedback(request):
    """Give feedback on AI recommendation"""
    movie_id = request.data.get('movie_id')
    feedback_type = request.data.get('feedback_type')  # liked, disliked, added_to_watchlist, watched
    ai_reasoning = request.data.get('ai_reasoning', '')
    
    if not movie_id or not feedback_type:
        return Response({'error': 'movie_id and feedback_type are required'}, status=400)
    
    AIRecommendationFeedback.objects.create(
        user=request.user,
        movie_id=movie_id,
        feedback_type=feedback_type,
        ai_reasoning=ai_reasoning
    )
    
    return Response({'message': 'Feedback recorded successfully'})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def save_preference(request):
    """Save user preference to memory"""
    key = request.data.get('key')
    value = request.data.get('value')
    
    if not key or value is None:
        return Response({'error': 'key and value are required'}, status=400)
    
    pref, created = UserPreferenceMemory.objects.update_or_create(
        user=request.user,
        key=key,
        defaults={'value': value}
    )
    
    return Response({
        'message': 'Preference saved',
        'key': key,
        'created': created
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_preferences(request):
    """Get all saved user preferences"""
    preferences = UserPreferenceMemory.objects.filter(user=request.user)
    
    data = {p.key: p.value for p in preferences}
    
    return Response(data)


# Admin Analytics Endpoints

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_analytics(request):
    """Get admin analytics overview"""
    if not request.user.is_staff:
        return Response({'error': 'Admin access required'}, status=403)
    
    # Get date range
    days = int(request.query_params.get('days', 30))
    
    # Get analytics data
    analytics = AIAnalytics.objects.all()[:days]
    
    # Aggregate data
    total_conversations = sum(a.total_conversations for a in analytics)
    total_messages = sum(a.total_messages for a in analytics)
    avg_response_time = sum(a.avg_response_time for a in analytics) / len(analytics) if analytics else 0
    
    # Mood distribution
    mood_dist = {}
    for a in analytics:
        for mood, count in (a.mood_distribution or {}).items():
            mood_dist[mood] = mood_dist.get(mood, 0) + count
    
    # Genre distribution
    genre_dist = {}
    for a in analytics:
        for genre, count in (a.genre_requests or {}).items():
            genre_dist[genre] = genre_dist.get(genre, 0) + count
    
    # Language distribution
    lang_dist = {}
    for a in analytics:
        for lang, count in (a.language_distribution or {}).items():
            lang_dist[lang] = lang_dist.get(lang, 0) + count
    
    # Daily trends
    daily_data = [{
        'date': str(a.date),
        'conversations': a.total_conversations,
        'messages': a.total_messages
    } for a in analytics]
    
    return Response({
        'summary': {
            'total_conversations': total_conversations,
            'total_messages': total_messages,
            'avg_response_time': round(avg_response_time, 2),
            'unique_users': sum(a.unique_users for a in analytics)
        },
        'mood_distribution': mood_dist,
        'genre_requests': genre_dist,
        'language_distribution': lang_dist,
        'daily_trends': daily_data
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_mood_analysis(request):
    """Get detailed mood analysis"""
    if not request.user.is_staff:
        return Response({'error': 'Admin access required'}, status=403)
    
    mood_entries = AIMoodEntry.objects.all().order_by('-created_at')[:1000]
    
    # Group by mood
    mood_counts = mood_entries.values('mood').annotate(count=Count('id')).order_by('-count')
    
    # Recent entries
    recent = [{
        'user': e.user.email,
        'mood': e.mood,
        'context': e.context,
        'created_at': e.created_at
    } for e in mood_entries[:50]]
    
    return Response({
        'mood_counts': list(mood_counts),
        'recent_entries': recent
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_feedback_analysis(request):
    """Get feedback analysis"""
    if not request.user.is_staff:
        return Response({'error': 'Admin access required'}, status=403)
    
    feedback = AIRecommendationFeedback.objects.all()
    
    # Feedback type distribution
    feedback_counts = feedback.values('feedback_type').annotate(count=Count('id')).order_by('-count')
    
    # Recent feedback
    recent = [{
        'user': f.user.email,
        'movie_id': f.movie_id,
        'feedback_type': f.feedback_type,
        'ai_reasoning': f.ai_reasoning,
        'created_at': f.created_at
    } for f in feedback[:50]]
    
    return Response({
        'feedback_counts': list(feedback_counts),
        'recent_feedback': recent
    })


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_session(request, session_id):
    """Delete a chat session"""
    try:
        session = AIChatSession.objects.get(session_id=session_id, user=request.user)
        session.delete()
        return Response({'message': 'Session deleted successfully'})
    except AIChatSession.DoesNotExist:
        return Response({'error': 'Session not found'}, status=404)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def clear_history(request):
    """Clear all chat history for user"""
    AIChatSession.objects.filter(user=request.user).delete()
    return Response({'message': 'Chat history cleared successfully'})