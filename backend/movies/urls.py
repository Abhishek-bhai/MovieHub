from django.urls import path
from . import views

urlpatterns = [
    path('trending/', views.trending),
    path('top-rated/', views.top_rated),
    path('search/', views.search),
    path('genres/', views.genres),
    path('surprise/', views.surprise_me),
    path('mood/', views.mood_movies),
    path('<int:movie_id>/', views.movie_detail),
    path('genre/<int:genre_id>/', views.by_genre),
]
