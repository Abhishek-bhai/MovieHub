from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    email = models.EmailField(unique=True)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    cover_banner = models.URLField(blank=True, null=True)
    bio = models.TextField(blank=True, null=True)
    favorite_genres = models.JSONField(default=list)
    favorite_actors = models.JSONField(default=list)
    favorite_directors = models.JSONField(default=list)
    preferred_language = models.CharField(max_length=50, default='English')
    ott_subscriptions = models.JSONField(default=list)  # List of OTT platforms
    notification_preferences = models.JSONField(default=dict)  # Dict of preferences
    privacy_settings = models.JSONField(default=dict)  # Dict of settings
    theme_preference = models.CharField(max_length=10, default='dark')
    created_at = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return self.email


class WatchHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='watch_history')
    movie_id = models.IntegerField()
    watched_at = models.DateTimeField(auto_now_add=True)
    rating = models.FloatField(null=True, blank=True)

    class Meta:
        unique_together = ('user', 'movie_id')
        ordering = ['-watched_at']


class Watchlist(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='watchlist')
    movie_id = models.IntegerField()
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'movie_id')
        ordering = ['-added_at']


class LoginHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='login_history')
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField()
    login_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-login_at']
