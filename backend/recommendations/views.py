from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from users.models import WatchHistory
from movies.tmdb import tmdb_get
import requests
from django.conf import settings
from django.core.cache import cache


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def personalized(request):
    history = WatchHistory.objects.filter(user=request.user).order_by('-watched_at')[:5]

    if not history:
        # New user - return popular movies from cache
        cache_key = 'popular_movies'
        data = cache.get(cache_key)
        if not data:
            data = tmdb_get('/movie/popular').get('results', [])[:10]
            cache.set(cache_key, data, 300)  # cache 5 min
        return Response(data)

    history_ids = [h.movie_id for h in history]
    last_watched_id = history_ids[0]

    # Use TMDB similar endpoint - fast single call
    cache_key = f'similar_{last_watched_id}'
    results = cache.get(cache_key)
    if not results:
        data = tmdb_get(f'/movie/{last_watched_id}/similar')
        results = data.get('results', [])[:10]
        cache.set(cache_key, results, 300)

    return Response(results)


@api_view(['GET'])
@permission_classes([AllowAny])
def similar_movies(request, movie_id):
    cache_key = f'similar_{movie_id}'
    results = cache.get(cache_key)
    if not results:
        data = tmdb_get(f'/movie/{movie_id}/similar')
        results = data.get('results', [])[:10]
        cache.set(cache_key, results, 300)
    return Response(results)


@api_view(['GET'])
@permission_classes([AllowAny])
def chatbot(request):
    query = request.GET.get('q', '')
    if not query:
        return Response({'error': 'Query required'}, status=400)

    keywords = query.lower()
    for phrase in ['suggest movies like', 'movies like', 'similar to', 'recommend']:
        keywords = keywords.replace(phrase, '').strip()

    cache_key = f'chatbot_{keywords}'
    results = cache.get(cache_key)
    if not results:
        res = requests.get(
            f"{settings.TMDB_BASE_URL}/search/movie",
            params={'api_key': settings.TMDB_API_KEY, 'query': keywords}
        )
        results = res.json().get('results', [])[:8] if res.status_code == 200 else []
        cache.set(cache_key, results, 300)

    return Response({
        'query': query,
        'results': results,
        'message': f"Here are movies related to '{keywords}'"
    })
