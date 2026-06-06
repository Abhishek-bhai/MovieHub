from django.urls import path
from . import views

urlpatterns = [
    # Session management
    path('create-session/', views.create_session, name='create_session'),
    path('sessions/', views.get_sessions, name='get_sessions'),
    path('sessions/<str:session_id>/', views.get_session_messages, name='get_session_messages'),
    path('sessions/<str:session_id>/delete/', views.delete_session, name='delete_session'),
    path('clear-history/', views.clear_history, name='clear_history'),
    
    # Chat endpoints
    path('send/', views.send_message, name='send_message'),
    
    # Specialized recommendations
    path('mood/', views.mood_recommendations, name='mood_recommendations'),
    path('therapist/', views.therapist_recommendations, name='therapist_recommendations'),
    path('couple-family/', views.couple_family_recommendations, name='couple_family_recommendations'),
    
    # Feedback and preferences
    path('feedback/', views.give_feedback, name='give_feedback'),
    path('preferences/', views.get_preferences, name='get_preferences'),
    path('preferences/save/', views.save_preference, name='save_preference'),
    
    # Admin analytics
    path('admin/analytics/', views.admin_analytics, name='admin_analytics'),
    path('admin/mood-analysis/', views.admin_mood_analysis, name='admin_mood_analysis'),
    path('admin/feedback-analysis/', views.admin_feedback_analysis, name='admin_feedback_analysis'),
]