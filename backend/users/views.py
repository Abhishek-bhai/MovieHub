from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.db.models import Count, Avg, Sum
from .models import WatchHistory, Watchlist, LoginHistory
from .serializers import (
    RegisterSerializer, LoginSerializer,
    UserSerializer, WatchHistorySerializer, WatchlistSerializer, LoginHistorySerializer
)


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key, 'user': UserSerializer(user).data}, status=201)
    return Response(serializer.errors, status=400)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        token, _ = Token.objects.get_or_create(user=user)
        # Track login history
        LoginHistory.objects.create(
            user=user,
            ip_address=request.META.get('REMOTE_ADDR'),
            user_agent=request.META.get('HTTP_USER_AGENT', '')
        )
        return Response({'token': token.key, 'user': UserSerializer(user).data})
    return Response(serializer.errors, status=400)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    request.user.auth_token.delete()
    return Response({'message': 'Logged out'})


@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def profile(request):
    if request.method == 'GET':
        return Response(UserSerializer(request.user).data)
    serializer = UserSerializer(request.user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_avatar(request):
    if 'avatar' not in request.FILES:
        return Response({'error': 'No avatar file provided'}, status=400)
    
    avatar_file = request.FILES['avatar']
    
    # Validate file type
    allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if avatar_file.content_type not in allowed_types:
        return Response({'error': 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.'}, status=400)
    
    # Validate file size (max 5MB)
    if avatar_file.size > 5 * 1024 * 1024:
        return Response({'error': 'File too large. Maximum size is 5MB.'}, status=400)
    
    # Save the file
    request.user.avatar = avatar_file
    request.user.save()
    
    return Response({
        'message': 'Avatar uploaded successfully',
        'avatar_url': request.user.avatar.url if request.user.avatar else None
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_cover_banner(request):
    if 'cover_banner' not in request.FILES:
        return Response({'error': 'No cover banner file provided'}, status=400)
    
    cover_file = request.FILES['cover_banner']
    
    # Validate file type
    allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if cover_file.content_type not in allowed_types:
        return Response({'error': 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.'}, status=400)
    
    # Validate file size (10MB max)
    if cover_file.size > 10 * 1024 * 1024:
        return Response({'error': 'File too large. Maximum size is 10MB.'}, status=400)
    
    # Save the file
    request.user.cover_banner = cover_file
    request.user.save()
    
    return Response({
        'message': 'Cover banner uploaded successfully',
        'cover_banner_url': request.user.cover_banner.url if request.user.cover_banner else None
    })


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def watchlist(request):
    if request.method == 'GET':
        items = Watchlist.objects.filter(user=request.user)
        return Response(WatchlistSerializer(items, many=True).data)
    movie_id = request.data.get('movie_id')
    obj, created = Watchlist.objects.get_or_create(user=request.user, movie_id=movie_id)
    if not created:
        obj.delete()
        return Response({'status': 'removed'})
    return Response({'status': 'added'}, status=201)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def watch_stats(request):
    user = request.user
    history = WatchHistory.objects.filter(user=user)
    total_movies = history.count()
    total_hours = total_movies * 2
    avg_rating = history.aggregate(Avg('rating'))['rating__avg'] or 0
    # Favorite genre: from favorite_genres or most watched
    favorite_genre = user.favorite_genres[0] if user.favorite_genres else 'Unknown'
    return Response({
        'total_movies_watched': total_movies,
        'total_hours_watched': total_hours,
        'favorite_genre': favorite_genre,
        'average_rating': round(avg_rating, 1)
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def login_history(request):
    items = LoginHistory.objects.filter(user=request.user)[:10]
    return Response(LoginHistorySerializer(items, many=True).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    old = request.data.get('old_password')
    new = request.data.get('new_password')
    if not request.user.check_password(old):
        return Response({'error': 'Wrong current password'}, status=400)
    if not new or len(new) < 6:
        return Response({'error': 'Password too short'}, status=400)
    request.user.set_password(new)
    request.user.save()
    return Response({'message': 'Password updated'})


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_account(request):
    user = request.user
    user.delete()
    return Response({'message': 'Account deleted'})


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def watch_history(request):
    if request.method == 'GET':
        items = WatchHistory.objects.filter(user=request.user)[:20]
        return Response(WatchHistorySerializer(items, many=True).data)
    movie_id = request.data.get('movie_id')
    rating = request.data.get('rating')
    obj, _ = WatchHistory.objects.update_or_create(
        user=request.user, movie_id=movie_id,
        defaults={'rating': rating}
    )
    return Response(WatchHistorySerializer(obj).data, status=201)
