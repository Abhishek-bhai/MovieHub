from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from .models import WatchHistory, Watchlist
from .serializers import (
    RegisterSerializer, LoginSerializer,
    UserSerializer, WatchHistorySerializer, WatchlistSerializer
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
