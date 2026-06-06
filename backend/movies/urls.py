from django.urls import path
from . import views
from .ai_chat import ai_chat

urlpatterns = [
    path('trending/', views.trending),
    path('top-rated/', views.top_rated),
    path('search/', views.search),
    path('search-person/', views.search_person),
    path('genres/', views.genres),
    path('upcoming/', views.upcoming),
    path('now-playing/', views.now_playing),
    path('surprise/', views.surprise_me),
    path('mood/', views.mood_movies),
    path('discover/', views.discover),
    path('genre/<int:genre_id>/', views.by_genre),
    path('<int:movie_id>/similar/', views.similar),
    path('person/<int:person_id>/movies/', views.person_movies),
    path('ai-chat/', ai_chat),
    path('<int:movie_id>/', views.movie_detail),
]
