from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User, WatchHistory, Watchlist, LoginHistory


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'favorite_genres']

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            favorite_genres=validated_data.get('favorite_genres', [])
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate(self, data):
        user = authenticate(username=data['email'], password=data['password'])
        if not user:
            raise serializers.ValidationError("Invalid credentials")
        return {'user': user}


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'avatar', 'cover_banner', 'bio',
            'favorite_genres', 'favorite_actors', 'favorite_directors',
            'preferred_language', 'ott_subscriptions', 'notification_preferences',
            'privacy_settings', 'theme_preference', 'created_at', 'is_staff', 'is_active'
        ]
        read_only_fields = ['id', 'created_at', 'is_staff', 'is_active']


class WatchHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = WatchHistory
        fields = ['id', 'movie_id', 'watched_at', 'rating']


class WatchlistSerializer(serializers.ModelSerializer):
    class Meta:
        model = Watchlist
        fields = ['id', 'movie_id', 'added_at']


class LoginHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = LoginHistory
        fields = ['id', 'ip_address', 'user_agent', 'login_at']
