from django.urls import path
from . import views
from . import admin_views

urlpatterns = [
    path('register/', views.register),
    path('login/', views.login),
    path('logout/', views.logout),
    path('profile/', views.profile),
    path('upload-avatar/', views.upload_avatar),
    path('upload-cover-banner/', views.upload_cover_banner),
    path('watchlist/', views.watchlist),
    path('change-password/', views.change_password),
    path('history/', views.watch_history),
    path('stats/', views.watch_stats),
    path('login-history/', views.login_history),
    path('delete/', views.delete_account),
    # Admin endpoints
    path('admin/stats/', admin_views.admin_stats),
    path('admin/users/', admin_views.admin_users),
    path('admin/users/<int:user_id>/ban/', admin_views.admin_ban_user),
    path('admin/users/<int:user_id>/delete/', admin_views.admin_delete_user),
    path('admin/activity/', admin_views.admin_activity),
    path('admin/login-logs/', admin_views.admin_login_logs),
]
