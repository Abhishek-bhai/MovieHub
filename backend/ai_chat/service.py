import os
import json
import requests
import re
from datetime import datetime, date
from django.conf import settings
from django.db.models import Count
import random

# OpenAI/Gemini API configuration
OPENAI_API_KEY = os.getenv('OPENAI_API_KEY', '')
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', '')

# Mood mappings for movie recommendations
MOOD_MOVIES = {
    'happy': {
        'genres': ['Comedy', 'Animation', 'Family', 'Adventure'],
        'description': 'Feel-good movies to match your happy mood!',
        'prompts': ['lighthearted comedies', 'animated favorites', 'feel-good movies']
    },
    'sad': {
        'genres': ['Drama', 'Romance', 'Documentary'],
        'description': 'Emotional movies that validate and comfort your feelings.',
        'prompts': ['emotional dramas', 'heartwarming stories', 'therapeutic movies']
    },
    'romantic': {
        'genres': ['Romance', 'Drama', 'Comedy'],
        'description': 'Love stories for a romantic mood.',
        'prompts': ['romantic comedies', 'love dramas', 'passionate films']
    },
    'bored': {
        'genres': ['Action', 'Adventure', 'Thriller', 'Sci-Fi'],
        'description': 'Exciting movies to beat the boredom!',
        'prompts': ['action-packed thrillers', 'adventure epics', 'gripping sci-fi']
    },
    'weekend binge': {
        'genres': ['Drama', 'Crime', 'Mystery', 'Sci-Fi'],
        'description': 'Perfect for a long binge session!',
        'prompts': ['binge-worthy series', 'long-running dramas', 'complex mysteries']
    },
    'family time': {
        'genres': ['Family', 'Animation', 'Comedy', 'Adventure'],
        'description': 'Movies the whole family can enjoy together.',
        'prompts': ['family animations', 'adventure for all ages', 'comedy for family']
    },
    'thriller mood': {
        'genres': ['Thriller', 'Horror', 'Mystery', 'Crime'],
        'description': 'Heart-pounding thrillers for your thriller mood!',
        'prompts': ['psychological thrillers', 'suspenseful mysteries', 'crime dramas']
    },
    'emotional mood': {
        'genres': ['Drama', 'Romance', 'War'],
        'description': 'Movies that touch the heart.',
        'prompts': ['emotional dramas', 'powerful stories', 'moving narratives']
    },
    'stress relief': {
        'genres': ['Comedy', 'Animation', 'Family'],
        'description': 'Relax and unwind with these feel-good picks!',
        'prompts': ['light comedies', 'funny animations', 'stress-free entertainment']
    },
    'motivation needed': {
        'genres': ['Biography', 'Drama', 'Sport'],
        'description': 'Inspiring stories to boost your motivation!',
        'prompts': ['inspirational biographies', 'sports dramas', 'motivational stories']
    }
}

# Therapist mode recommendations
THERAPIST_RECOMMENDATIONS = {
    'stress relief': {
        'description': 'Movies to help you unwind and relax',
        'movie_types': ['light comedies', 'nature documentaries', 'animated films', 'feel-good movies']
    },
    'breakup recovery': {
        'description': 'Healing movies for heartache',
        'movie_types': ['empowering stories', 'romantic comedies', 'self-discovery dramas', 'inspirational films']
    },
    'motivation': {
        'description': 'Boost your energy and confidence',
        'movie_types': ['biographical dramas', 'sports films', 'underdog stories', 'achievement narratives']
    },
    'confidence booster': {
        'description': 'Movies that make you feel powerful',
        'movie_types': ['empowering action', 'hero journeys', 'self-belief stories', 'triumphant narratives']
    },
    'relaxing weekend': {
        'description': 'Perfect for a calm weekend viewing',
        'movie_types': ['light-hearted comedies', 'cozy mysteries', 'nature films', 'peaceful dramas']
    }
}

# Couple/Family modes
COUPLE_MODES = {
    'couple movie night': {
        'genres': ['Romance', 'Comedy', 'Drama', 'Thriller'],
        'description': 'Perfect picks for a romantic evening together',
        'prompts': ['romantic date movies', 'couple-friendly thrillers', 'date night comedies']
    },
    'family dinner movie': {
        'genres': ['Family', 'Animation', 'Comedy', 'Adventure'],
        'description': 'Movies the whole family will love',
        'prompts': ['family animations', 'adventure for all ages', 'wholesome comedies']
    },
    'friends weekend binge': {
        'genres': ['Action', 'Comedy', 'Horror', 'Sci-Fi'],
        'description': 'Perfect for a fun weekend with friends',
        'prompts': ['action comedies', 'horror for groups', 'sci-fi adventures', 'party movies']
    }
}


class AIService:
    def __init__(self, user=None, session=None):
        self.user = user
        self.session = session
        self.conversation_history = []
    
    def detect_mood(self, message):
        message_lower = message.lower()
        mood_keywords = {
            'happy': ['happy', 'excited', 'great', 'wonderful', 'amazing', 'love it', 'feeling good', 'cheerful', 'joy'],
            'sad': ['sad', 'depressed', 'down', 'feeling bad', 'heartbroken', 'upset', 'grief', 'miss', 'lonely'],
            'romantic': ['romantic', 'in love', 'date night', 'couple', 'valentine', 'love story', 'romance'],
            'bored': ['bored', 'nothing to watch', 'boring', 'need something', 'kill time', 'free time'],
            'weekend binge': ['weekend', 'binge', 'long movie', 'marathon', 'watch a lot', 'series'],
            'family time': ['family', 'kids', 'parents', 'together', 'family time', 'children', 'kids'],
            'thriller mood': ['thriller', 'suspense', 'scary', 'intense', 'edge of seat', 'suspenseful'],
            'emotional': ['emotional', 'touching', 'moving', 'cry', 'tears', 'feelings', 'deep'],
            'stress relief': ['stressed', 'tired', 'relax', 'unwind', 'calm', 'peace', 'rest', 'anxious'],
            'motivation needed': ['motivation', 'inspired', 'energy', 'boost', 'drive', 'ambition', 'goal']
        }
        for mood, keywords in mood_keywords.items():
            if any(keyword in message_lower for keyword in keywords):
                return mood
        return None
    
    def detect_language(self, message):
        hindi_patterns = [
            r'[\u0900-\u097F]',
            r'\b(bhai|behen|yaar|dost|mast|shandaar|bindaas|accha|bahut|kya|hai|kaise|kaun|kya|abhi|phir|lekin|aur|to|yeh|woh)\b',
            r'\b(movie|film|batao|dekho|dekhein|suno|chalo|chalna|rukho)\b'
        ]
        for pattern in hindi_patterns:
            if re.search(pattern, message.lower()):
                return 'hi'
        return 'en'
    
    def detect_intent(self, message):
        message_lower = message.lower()
        intents = {
            'recommendation': ['recommend', 'suggest', 'what to watch', 'any good', 'suggestion', 'should i watch', 'batao'],
            'search': ['search', 'find', 'look for', 'is there', 'do you have', 'khojo', 'dhundo'],
            'mood': ['feeling', 'mood', 'emotion', 'i am', 'i feel', 'i want'],
            'watchlist': ['watchlist', 'saved', 'my list', 'add to', 'save'],
            'comparison': ['compare', 'vs', 'versus', 'difference between', 'which is better'],
            'therapist': ['stress', 'breakup', 'motivation', 'confidence', 'relax', 'feeling down', 'emotional'],
            'couple': ['couple', 'date night', 'romantic evening', 'two of us'],
            'family': ['family', 'kids', 'parents', 'children', 'together'],
            'explain': ['why', 'explain', 'reason', 'because', 'how come'],
            'followup': ['what about', 'and what', 'more like', 'also', 'other options']
        }
        detected_intents = []
        for intent, keywords in intents.items():
            if any(keyword in message_lower for keyword in keywords):
                detected_intents.append(intent)
        return detected_intents if detected_intents else ['general']
    
    def extract_genre_preferences(self, message):
        genres = ['Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Family', 'Fantasy', 'History', 'Horror', 'Music', 'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'War', 'Western']
        message_lower = message.lower()
        found_genres = []
        for genre in genres:
            if genre.lower() in message_lower:
                found_genres.append(genre)
        return found_genres
    
    def extract_actor_preferences(self, message):
        bollywood_actors = ['shahrukh', 'salman', 'aamir', 'akshay', 'hrithik', 'ranbir', 'deepika', 'katrina', 'priyanka', 'alia']
        hollywood_actors = ['tom cruise', 'brad pitt', 'leonardo dicaprio', 'robert downey', 'scarlett johansson', 'chris evans']
        message_lower = message.lower()
        found_actors = []
        for actor in bollywood_actors + hollywood_actors:
            if actor in message_lower:
                found_actors.append(actor.title())
        return found_actors
    
    def build_prompt(self, message, user_context, mood=None, language='en'):
        context_parts = []
        if user_context.get('watch_history'):
            recent_watched = user_context['watch_history'][:5]
            if recent_watched:
                context_parts.append(f"Recently watched: {', '.join([str(m) for m in recent_watched])}")
        if user_context.get('favorite_genres'):
            context_parts.append(f"Favorite genres: {', '.join(user_context['favorite_genres'])}")
        if user_context.get('watchlist_count'):
            context_parts.append(f"Watchlist has {user_context['watchlist_count']} movies")
        if user_context.get('preferred_language'):
            context_parts.append(f"Preferred language: {user_context['preferred_language']}")
        user_context_str = "\n".join(context_parts) if context_parts else "No watch history yet"
        
        lang_instruction = {
            'en': "Respond in English with natural, conversational tone.",
            'hi': "Respond in Hinglish (mix of Hindi and English) with natural conversational tone."
        }.get(language, "Respond in English.")
        
        prompt = f"""You are MovieMate AI, a smart movie recommendation companion. {lang_instruction}

User Context:
{user_context_str}

Current Mood: {mood if mood else 'Not specified'}

User Message: {message}

Your task:
1. Understand what the user wants - recommendations, search, or general conversation
2. If recommending movies, provide 3-5 specific movie suggestions with brief explanations
3. If asking follow-up questions, keep them natural and limited (1-2 questions max)
4. Be conversational, friendly, and helpful
5. Always explain WHY you're recommending a movie

Response format (for recommendations):
- Start with a conversational response
- Then list movies in this format:
  Movie Title (Year) - Genre
  Why: Brief reason for recommendation

For follow-up questions, ask naturally like:
- "Hindi or English?"
- "Do you prefer movies or web series?"
- "Family watch or solo."
"""
        
        return prompt
    
    def call_openai(self, prompt):
        if not OPENAI_API_KEY:
            return self.fallback_response(prompt)
        try:
            headers = {
                'Authorization': f'Bearer {OPENAI_API_KEY}',
                'Content-Type': 'application/json'
            }
            data = {
                'model': 'gpt-3.5-turbo',
                'messages': [
                    {'role': 'system', 'content': 'You are MovieMate AI, a helpful movie recommendation assistant.'},
                    {'role': 'user', 'content': prompt}
                ],
                'temperature': 0.7,
                'max_tokens': 500
            }
            response = requests.post(
                'https://api.openai.com/v1/chat/completions',
                headers=headers,
                json=data,
                timeout=30
            )
            if response.status_code == 200:
                return response.json()['choices'][0]['message']['content']
            else:
                return self.fallback_response(prompt)
        except Exception as e:
            print(f"OpenAI API error: {e}")
            return self.fallback_response(prompt)
    
    def call_gemini(self, prompt):
        if not GEMINI_API_KEY:
            return self.fallback_response(prompt)
        try:
            url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={GEMINI_API_KEY}'
            data = {
                'contents': [{'parts': [{'text': prompt}]}],
                'generationConfig': {
                    'temperature': 0.7,
                    'maxOutputTokens': 500
                }
            }
            response = requests.post(url, json=data, timeout=30)
            if response.status_code == 200:
                return response.json()['candidates'][0]['content']['parts'][0]['text']
            else:
                return self.fallback_response(prompt)
        except Exception as e:
            print(f"Gemini API error: {e}")
            return self.fallback_response(prompt)
    
    def fallback_response(self, prompt):
        mood = None
        for m in MOOD_MOVIES:
            if m in prompt.lower():
                mood = m
                break
        language = 'hi' if 'hinglish' in prompt.lower() else 'en'
        responses = {
            'en': [
                f"I understand you're looking for movie recommendations. Based on your mood, I'd suggest exploring {', '.join(MOOD_MOVIES.get(mood, {}).get('genres', ['Action', 'Drama']))[:3]} movies.",
                "I'd love to help you find the perfect movie! Could you tell me more about what you're in the mood for?",
                "Great question! Let me think about some great options for you..."
            ],
            'hi': [
                f"Accha, aap movie recommendations chahte hain! Mood ke hisab se main {', '.join(MOOD_MOVIES.get(mood, {}).get('genres', ['Action', 'Drama'])[:3])} recommend karta hoon.",
                "Bohot badhiya! Aur batao, aap kis mood mein hain aaj?",
                "Samjho! Thoda aur detail batao, main best suggestion dunga..."
            ]
        }
        return random.choice(responses.get(language, responses['en']))
    
    def generate_response(self, message, user_context):
        mood = self.detect_mood(message)
        language = self.detect_language(message)
        intents = self.detect_intent(message)
        genres = self.extract_genre_preferences(message)
        actors = self.extract_actor_preferences(message)
        prompt = self.build_prompt(message, user_context, mood, language)
        
        if OPENAI_API_KEY:
            response = self.call_openai(prompt)
        elif GEMINI_API_KEY:
            response = self.call_gemini(prompt)
        else:
            response = self.fallback_response(prompt)
        
        movie_ids = self.extract_movie_ids_from_response(response)
        
        return {
            'response': response,
            'mood_detected': mood,
            'language_detected': language,
            'intents': intents,
            'genres_detected': genres,
            'actors_detected': actors,
            'movie_recommendations': movie_ids
        }
    
    def extract_movie_ids_from_response(self, response):
        return []


def get_ai_response(user, session, message, user_context):
    ai_service = AIService(user=user, session=session)
    return ai_service.generate_response(message, user_context)


def get_mood_based_recommendations(mood, language='en'):
    mood_data = MOOD_MOVIES.get(mood.lower().replace(' ', '_'))
    if not mood_data:
        return {
            'description': 'Try expressing your mood more clearly for better recommendations.',
            'genres': [],
            'prompts': []
        }
    return mood_data


def get_therapist_recommendations(category, language='en'):
    category_key = category.lower().replace(' ', '_')
    data = THERAPIST_RECOMMENDATIONS.get(category_key)
    if not data:
        return {
            'description': 'I can help with stress relief, breakup recovery, motivation, confidence, or relaxing weekend movies.',
            'movie_types': []
        }
    return data


def get_couple_family_recommendations(mode, language='en'):
    mode_key = mode.lower().replace(' ', '_')
    data = COUPLE_MODES.get(mode_key)
    if not data:
        return {
            'description': 'Try saying "couple movie night" or "family movie" for specific recommendations.',
            'genres': [],
            'prompts': []
        }
    return data


def track_analytics(message, mood, genres, language):
    from .models import AIAnalytics
    today = date.today()
    try:
        analytics, created = AIAnalytics.objects.get_or_create(date=today)
        analytics.total_messages += 1
        if mood:
            mood_dist = analytics.mood_distribution
            mood_dist[mood] = mood_dist.get(mood, 0) + 1
            analytics.mood_distribution = mood_dist
        for genre in genres:
            genre_dist = analytics.genre_requests
            genre_dist[genre] = genre_dist.get(genre, 0) + 1
            analytics.genre_requests = genre_dist
        lang_dist = analytics.language_distribution
        lang_dist[language] = lang_dist.get(language, 0) + 1
        analytics.language_distribution = lang_dist
        analytics.save()
    except Exception as e:
        print(f"Analytics tracking error: {e}")