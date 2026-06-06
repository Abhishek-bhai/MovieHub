from django.contrib import admin
from .models import (
    AIChatSession, AIChatMessage, UserPreferenceMemory, 
    AIMoodEntry, AIRecommendationFeedback, AIAnalytics
)


@admin.register(AIChatSession)
class AIChatSessionAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'session_id', 'detected_mood', 'conversation_mode', 'created_at', 'is_active']
    list_filter = ['is_active', 'conversation_mode', 'detected_mood', 'created_at']
    search_fields = ['user__email', 'session_id']


@admin.register(AIChatMessage)
class AIChatMessageAdmin(admin.ModelAdmin):
    list_display = ['id', 'session', 'role', 'content_preview', 'mood_detected', 'created_at']
    list_filter = ['role', 'mood_detected', 'created_at']
    search_fields = ['content']
    
    def content_preview(self, obj):
        return obj.content[:100] + '...' if len(obj.content) > 100 else obj.content


@admin.register(UserPreferenceMemory)
class UserPreferenceMemoryAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'key', 'updated_at']
    list_filter = ['key', 'updated_at']
    search_fields = ['user__email', 'key']


@admin.register(AIMoodEntry)
class AIMoodEntryAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'mood', 'context_preview', 'created_at']
    list_filter = ['mood', 'created_at']
    search_fields = ['user__email', 'context']
    
    def context_preview(self, obj):
        return obj.context[:50] + '...' if obj.context and len(obj.context) > 50 else obj.context


@admin.register(AIRecommendationFeedback)
class AIRecommendationFeedbackAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'movie_id', 'feedback_type', 'created_at']
    list_filter = ['feedback_type', 'created_at']
    search_fields = ['user__email']


@admin.register(AIAnalytics)
class AIAnalyticsAdmin(admin.ModelAdmin):
    list_display = ['id', 'date', 'total_conversations', 'total_messages', 'unique_users', 'avg_response_time']
    list_filter = ['date']
    ordering = ['-date']