import requests
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from django.conf import settings

BASE = settings.TMDB_BASE_URL
KEY = settings.TMDB_API_KEY


def fetch_popular_movies(pages=5):
    movies = []
    for page in range(1, pages + 1):
        res = requests.get(f"{BASE}/movie/popular", params={'api_key': KEY, 'page': page})
        if res.status_code == 200:
            movies.extend(res.json().get('results', []))
    return movies


def build_content_matrix(movies):
    """Build TF-IDF matrix from movie overview + genres"""
    corpus = []
    for m in movies:
        genre_names = ' '.join([g['name'] for g in m.get('genres', [])])
        text = f"{m.get('overview', '')} {genre_names} {m.get('title', '')}"
        corpus.append(text)
    vectorizer = TfidfVectorizer(stop_words='english', max_features=5000)
    matrix = vectorizer.fit_transform(corpus)
    return matrix


def content_based_recommend(target_movie_id, movies, top_n=10):
    """Find similar movies using cosine similarity on TF-IDF"""
    ids = [m['id'] for m in movies]
    if target_movie_id not in ids:
        return []

    matrix = build_content_matrix(movies)
    idx = ids.index(target_movie_id)
    scores = cosine_similarity(matrix[idx], matrix).flatten()
    scores[idx] = 0  # exclude itself
    top_indices = np.argsort(scores)[::-1][:top_n]
    return [movies[i] for i in top_indices]


def collaborative_recommend(user_history_ids, movies, top_n=10):
    """Simple collaborative: recommend popular movies not yet watched"""
    watched = set(user_history_ids)
    unseen = [m for m in movies if m['id'] not in watched]
    unseen.sort(key=lambda x: x.get('popularity', 0), reverse=True)
    return unseen[:top_n]


def hybrid_recommend(target_movie_id, user_history_ids, movies, top_n=10):
    """Combine content-based + collaborative filtering"""
    content = content_based_recommend(target_movie_id, movies, top_n)
    collab = collaborative_recommend(user_history_ids, movies, top_n)

    seen_ids = {m['id'] for m in content}
    combined = content[:]
    for m in collab:
        if m['id'] not in seen_ids:
            combined.append(m)
        if len(combined) >= top_n:
            break
    return combined[:top_n]
