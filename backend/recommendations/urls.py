from django.urls import path
from . import views

urlpatterns = [
    path('personalized/', views.personalized),
    path('similar/<int:movie_id>/', views.similar_movies),
    path('chatbot/', views.chatbot),
]
