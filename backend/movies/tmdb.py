import requests
import socket
import ssl
from django.conf import settings

BASE = 'https://api.themoviedb.org/3'
_tmdb_ip = None


def _resolve_tmdb_ip():
    """Resolve api.themoviedb.org via Cloudflare DoH — bypasses ISP DNS block."""
    global _tmdb_ip
    if _tmdb_ip:
        return _tmdb_ip
    try:
        r = requests.get(
            'https://1.1.1.1/dns-query',
            params={'name': 'api.themoviedb.org', 'type': 'A'},
            headers={'Accept': 'application/dns-json'},
            timeout=5,
        )
        answers = [a['data'] for a in r.json().get('Answer', []) if a.get('type') == 1]
        if answers:
            _tmdb_ip = answers[0]
            return _tmdb_ip
    except Exception as e:
        print(f'DoH resolve failed: {e}')
    return None


def tmdb_get(endpoint, params=None):
    params = params or {}
    params['api_key'] = settings.TMDB_API_KEY

    # Try normal request first
    try:
        r = requests.get(
            f'{BASE}{endpoint}',
            params=params,
            headers={'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json'},
            timeout=15,
        )
        if r.status_code == 200:
            return r.json()
    except Exception:
        pass

    # Fallback: use IP resolved via Cloudflare DoH
    ip = _resolve_tmdb_ip()
    if not ip:
        print(f'TMDB Error: Could not resolve IP for {endpoint}')
        return {}
    try:
        session = requests.Session()
        session.mount('https://', _HostHeaderSSLAdapter('api.themoviedb.org'))
        r = session.get(
            f'https://{ip}/3{endpoint}',
            params=params,
            headers={
                'Host': 'api.themoviedb.org',
                'User-Agent': 'Mozilla/5.0',
                'Accept': 'application/json',
            },
            timeout=15,
            verify=False,
        )
        if r.status_code == 200:
            return r.json()
        print(f'TMDB HTTP {r.status_code}: {endpoint}')
    except Exception as e:
        print(f'TMDB IP fallback error: {e}')
    return {}


class _HostHeaderSSLAdapter(requests.adapters.HTTPAdapter):
    """Allow SNI override so IP-based HTTPS requests work with TMDB's cert."""
    def __init__(self, server_hostname, **kwargs):
        self.server_hostname = server_hostname
        super().__init__(**kwargs)

    def init_poolmanager(self, connections, maxsize, block=False, **pool_kwargs):
        pool_kwargs['server_hostname'] = self.server_hostname
        super().init_poolmanager(connections, maxsize, block=block, **pool_kwargs)

    def proxy_manager_for(self, proxy, **proxy_kwargs):
        proxy_kwargs['server_hostname'] = self.server_hostname
        return super().proxy_manager_for(proxy, **proxy_kwargs)

    def cert_verify(self, conn, url, verify, cert):
        # Accept the TMDB certificate even when connecting to its IP address.
        super().cert_verify(conn, url, verify=False, cert=cert)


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

def get_upcoming():
    return tmdb_get('/movie/upcoming', {'region': 'IN'})

def get_now_playing():
    return tmdb_get('/movie/now_playing')

def get_similar(movie_id):
    return tmdb_get(f'/movie/{movie_id}/similar')

def search_person(name):
    return tmdb_get('/search/person', {'query': name})

def get_person_movies(person_id):
    return tmdb_get(f'/person/{person_id}/movie_credits')

def discover(params):
    return tmdb_get('/discover/movie', params)
