from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


class AIChatSession(models.Model):
    """Stores chat sessions for conversation memory"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ai_chat_sessions')
    session_id = models.CharField(max_length=100, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)
    
    # User preferences tracked in session
    detected_mood = models.CharField(max_length=50, blank=True, null=True)
    preferred_language = models.CharField(max_length=20, default='en')
    conversation_mode = models.CharField(max_length=50, default='normal')  # normal, couple, family, therapist
    
    class Meta:
        ordering = ['-updated_at']
    
    def __str__(self):
        return f"Chat Session {self.session_id} - {self.user.email}"


class AIChatMessage(models.Model):
    """Stores individual messages in a chat session"""
    session = models.ForeignKey(AIChatSession, on_delete=models.CASCADE, related_name='messages')
    role = models.CharField(max_length=20)  # user, assistant
    content = models.TextField()
    movie_recommendations = models.JSONField(default=list, blank=True)  # Store movie IDs if recommendations made
    mood_detected = models.CharField(max_length=50, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['created_at']
    
    def __str__(self):
        return f"{self.role}: {self.content[:50]}..."


class UserPreferenceMemory(models.Model):
    """Long-term user preference memory"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ai_preferences')
    key = models.CharField(max_length=100)
    value = models.JSONField()
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ('user', 'key')
    
    def __str__(self):
        return f"{self.user.email} - {self.key}"


class AIMoodEntry(models.Model):
    """Track user's mood entries for better recommendations"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='mood_entries')
    mood = models.CharField(max_length=50)
    context = models.TextField(blank=True, null=True)  # Why user feels this way
    movie_recommendations = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.email} - {self.mood}"


class AIRecommendationFeedback(models.Model):
    """Track user feedback on AI recommendations"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ai_feedback')
    movie_id = models.IntegerField()
    feedback_type = models.CharField(max_length=20)  # liked, disliked, added_to_watchlist, watched
    ai_reasoning = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.email} - {self.feedback_type} - Movie {self.movie_id}"


class AIAnalytics(models.Model):
    """Admin analytics for AI usage tracking"""
    date = models.DateField()
    total_conversations = models.IntegerField(default=0)
    total_messages = models.IntegerField(default=0)
    mood_distribution = models.JSONField(default=dict)  # {mood: count}
    genre_requests = models.JSONField(default=dict)  # {genre: count}
    language_distribution = models.JSONField(default=dict)  # {language: count}
    top_search_queries = models.JSONField(default=list)  # [{query, count}]
    avg_response_time = models.FloatField(default=0)  # in seconds
    unique_users = models.IntegerField(default=0)
    
    class Meta:
        ordering = ['-date']
    
    def __str__(self):
        return f"AI Analytics - {self.date}"