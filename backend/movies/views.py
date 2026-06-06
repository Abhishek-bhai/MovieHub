from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.core.cache import cache
from .tmdb import (
    get_trending, get_top_rated, get_movie_detail, search_movies,
    get_by_genre, get_genres, tmdb_get,
    get_upcoming, get_now_playing, get_similar, get_person_movies,
    search_person as tmdb_search_person, discover as tmdb_discover
)
import random


@api_view(['GET'])
@permission_classes([AllowAny])
def trending(request):
    data = cache.get('trending')
    if not data:
        data = get_trending().get('results', [])
        cache.set('trending', data, 300)
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def top_rated(request):
    data = cache.get('top_rated')
    if not data:
        data = get_top_rated().get('results', [])
        cache.set('top_rated', data, 300)
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def movie_detail(request, movie_id):
    cache_key = f'movie_{movie_id}'
    data = cache.get(cache_key)
    if not data:
        data = get_movie_detail(movie_id)
        cache.set(cache_key, data, 600)
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def search(request):
    query = request.GET.get('q', '')
    if not query:
        return Response([])
    cache_key = f'search_{query}'
    data = cache.get(cache_key)
    if not data:
        data = search_movies(query).get('results', [])
        cache.set(cache_key, data, 120)
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def by_genre(request, genre_id):
    cache_key = f'genre_{genre_id}'
    data = cache.get(cache_key)
    if not data:
        data = get_by_genre(genre_id).get('results', [])
        cache.set(cache_key, data, 300)
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def genres(request):
    data = cache.get('genres')
    if not data:
        data = get_genres().get('genres', [])
        cache.set('genres', data, 3600)
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def upcoming(request):
    data = cache.get('upcoming')
    if not data:
        data = get_upcoming().get('results', [])
        cache.set('upcoming', data, 300)
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def now_playing(request):
    data = cache.get('now_playing')
    if not data:
        data = get_now_playing().get('results', [])
        cache.set('now_playing', data, 300)
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def similar(request, movie_id):
    cache_key = f'similar_{movie_id}'
    data = cache.get(cache_key)
    if not data:
        data = get_similar(movie_id).get('results', [])
        cache.set(cache_key, data, 300)
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def search_person(request):
    query = request.GET.get('q', '')
    if not query:
        return Response([])
    data = cache.get(f'person_search_{query}')
    if not data:
        data = tmdb_search_person(query).get('results', [])
        cache.set(f'person_search_{query}', data, 120)
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def person_movies(request, person_id):
    cache_key = f'person_movies_{person_id}'
    data = cache.get(cache_key)
    if not data:
        data = get_person_movies(person_id).get('cast', [])
        cache.set(cache_key, data, 600)
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def discover(request):
    params = {
        'with_genres': request.GET.get('with_genres'),
        'with_original_language': request.GET.get('with_original_language'),
        'vote_average.gte': request.GET.get('vote_average.gte'),
        'vote_count.gte': request.GET.get('vote_count.gte'),
        'popularity.lte': request.GET.get('popularity.lte'),
        'sort_by': request.GET.get('sort_by', 'popularity.desc'),
    }
    params = {k: v for k, v in params.items() if v is not None}
    cache_key = f"discover_{hash(frozenset(params.items()))}"
    data = cache.get(cache_key)
    if not data:
        data = tmdb_discover(params).get('results', [])
        cache.set(cache_key, data, 300)
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def surprise_me(request):
    page = random.randint(1, 5)
    data = tmdb_get('/movie/popular', {'page': page})
    results = data.get('results', [])
    if results:
        return Response(random.choice(results))
    return Response({}, status=404)


@api_view(['GET'])
@permission_classes([AllowAny])
def mood_movies(request):
    mood = request.GET.get('mood', 'happy')
    mood_genre_map = {
        'happy': 35,
        'sad': 18,
        'excited': 28,
        'scared': 27,
        'romantic': 10749,
        'thriller': 53,
        'adventure': 12,
    }
    genre_id = mood_genre_map.get(mood, 35)
    cache_key = f'mood_{mood}'
    data = cache.get(cache_key)
    if not data:
        data = get_by_genre(genre_id).get('results', [])
        cache.set(cache_key, data, 300)
    return Response(data)
