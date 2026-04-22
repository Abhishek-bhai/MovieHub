import requests
from django.conf import settings

TMDB_KEY = settings.TMDB_API_KEY
BASE = settings.TMDB_BASE_URL

session = requests.Session()
session.headers.update({'User-Agent': 'Mozilla/5.0'})


def tmdb_get(endpoint, params=None):
    params = params or {}
    params['api_key'] = TMDB_KEY
    try:
        res = session.get(f"{BASE}{endpoint}", params=params, timeout=15)
        return res.json() if res.status_code == 200 else {}
    except Exception as e:
        print(f"TMDB Error: {e}")
        return {}


def get_trending():
    return tmdb_get('/trending/movie/week')

def get_top_rated():
    return tmdb_get('/movie/top_rated')

def get_movie_detail(movie_id):
    return tmdb_get(f'/movie/{movie_id}', {'append_to_response': 'credits,videos,similar'})

def search_movies(query):
    return tmdb_get('/search/movie', {'query': query})

def get_by_genre(genre_id):
    return tmdb_get('/discover/movie', {'with_genres': genre_id, 'sort_by': 'popularity.desc'})

def get_genres():
    return tmdb_get('/genre/movie/list')
