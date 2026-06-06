from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.core.cache import cache
from movies.tmdb import tmdb_get
import json, re

# ── Mood → TMDB genre map ─────────────────────────────────────
MOOD_GENRE = {
    'happy': 35, 'sad': 18, 'excited': 28, 'scared': 27,
    'romantic': 10749, 'thriller': 53, 'adventure': 12,
    'family': 10751, 'comedy': 35, 'action': 28,
    'scifi': 878, 'horror': 27, 'drama': 18, 'animation': 16,
    'mystery': 9648, 'crime': 80, 'documentary': 99,
}

MOOD_KEYWORDS = {
    'sad': ['sad', 'cry', 'depress', 'upset', 'unhappy', 'down', 'gloomy', 'dukhi', 'rona'],
    'happy': ['happy', 'joy', 'celebrat', 'excited', 'great', 'awesome', 'fun', 'khush', 'mast'],
    'romantic': ['romantic', 'love', 'romance', 'pyaar', 'couple', 'date night', 'valentine'],
    'stressed': ['stress', 'tired', 'exhaust', 'overwhelm', 'anxious', 'tension', 'thaka'],
    'bored': ['bored', 'nothing to do', 'free time', 'timepass', 'bore', 'bakwas'],
    'lonely': ['lonely', 'alone', 'miss', 'heartbreak', 'breakup', 'akela'],
    'family': ['family', 'kids', 'children', 'parents', 'together', 'ghar', 'bachche'],
    'thriller': ['thriller', 'suspense', 'mystery', 'dark', 'intense', 'mind bending', 'twist'],
    'action': ['action', 'fight', 'hero', 'superhero', 'war', 'battle', 'adventure'],
    'comedy': ['comedy', 'funny', 'laugh', 'humor', 'comic', 'hasna', 'mazedaar'],
    'horror': ['horror', 'scary', 'ghost', 'fear', 'dark', 'darr', 'bhoot'],
    'motivation': ['motivat', 'inspire', 'success', 'achieve', 'hustle', 'josh', 'himmat'],
    'relaxing': ['relax', 'chill', 'calm', 'peaceful', 'light', 'easy', 'sukoon'],
}

THERAPY_MAP = {
    'breakup': {'genre': 10749, 'msg': 'Healing your heart 💙', 'reason': 'Warm films that help you heal after a breakup'},
    'stress': {'genre': 35, 'msg': 'Stress relief mode 🌿', 'reason': 'Light comedies are the best stress-busters'},
    'motivation': {'genre': 28, 'msg': 'Charging you up! ⚡', 'reason': 'Inspiring films to fuel your fire'},
    'lonely': {'genre': 10749, 'msg': 'You are not alone 🤗', 'reason': 'Warm films that feel like a friend'},
    'bored': {'genre': 28, 'msg': 'Killing your boredom! 🎯', 'reason': 'High-energy films to get you going'},
    'relaxing': {'genre': 35, 'msg': 'Chill mode activated 😌', 'reason': 'Easy-going films for a peaceful evening'},
}

HINGLISH_MAP = {
    'bhai': 'friend', 'yaar': 'friend', 'mast': 'great', 'achi': 'good',
    'dekhna': 'watch', 'movie bata': 'recommend movie', 'koi': 'any',
    'acchi': 'good', 'sundar': 'beautiful', 'dhamaka': 'action',
    'dil': 'emotional', 'dard': 'sad', 'hasna': 'comedy',
}


def normalize_hinglish(text):
    t = text.lower()
    for hi, en in HINGLISH_MAP.items():
        t = t.replace(hi, en)
    return t


def detect_mood(text):
    t = normalize_hinglish(text.lower())
    for mood, keywords in MOOD_KEYWORDS.items():
        if any(k in t for k in keywords):
            return mood
    return None


def detect_therapy(text):
    t = text.lower()
    for key in THERAPY_MAP:
        if key in t:
            return key
    return None


def fetch_movies(genre_id=28, query=None, limit=5):
    if query:
        cache_key = f'ai_search_{query[:30]}'
        cached = cache.get(cache_key)
        if cached:
            return cached
        data = tmdb_get('/search/movie', {'query': query})
        results = data.get('results', [])[:limit]
        cache.set(cache_key, results, 300)
        return results
    cache_key = f'ai_genre_{genre_id}'
    cached = cache.get(cache_key)
    if cached:
        return cached
    data = tmdb_get('/discover/movie', {'with_genres': genre_id, 'sort_by': 'popularity.desc'})
    results = data.get('results', [])[:limit]
    cache.set(cache_key, results, 300)
    return results


def get_user_context(user):
    if not user or not user.is_authenticated:
        return {}
    from users.models import WatchHistory, Watchlist
    history = list(WatchHistory.objects.filter(user=user).values('movie_id', 'rating')[:10])
    watchlist = list(Watchlist.objects.filter(user=user).values('movie_id')[:5])
    return {
        'username': user.username,
        'favorite_genres': user.favorite_genres or [],
        'watched_count': len(history),
        'watchlist_count': len(watchlist),
        'avg_rating': round(sum(h['rating'] or 0 for h in history) / max(len(history), 1), 1),
    }


def build_ai_response(text, user_context=None, history=None):
    t = normalize_hinglish(text.lower().strip())
    ctx = user_context or {}
    username = ctx.get('username', 'there')
    fav_genres = ctx.get('favorite_genres', [])

    # Greeting
    if re.match(r'^(hi|hello|hey|sup|yo|namaste|hola|howdy|greetings)[\s!?.]*$', t):
        name_part = f', {username}' if username != 'there' else ''
        return {
            'text': f"Hey{name_part}! 👋 I'm **MovieHub AI** — your personal movie companion!\n\nTell me your mood, a genre, or ask anything about movies 🎬",
            'movies': [],
            'reason': None,
            'followUp': 'What kind of movie are you in the mood for? 🎭',
            'suggestions': ['😂 Comedy', '🎬 Action', '💔 Emotional', '🎲 Surprise Me', '👨‍👩‍👧 Family Night'],
            'mood': None,
        }

    # Thanks / Bye
    if re.search(r'\b(thank|thanks|thx|ty)\b', t):
        return {'text': "You're welcome! 😊 Enjoy the movie! 🍿", 'movies': [], 'reason': None, 'suggestions': ['More recommendations?', '🎲 Surprise Me']}
    if re.search(r'\b(bye|goodbye|see you|later)\b', t):
        return {'text': "Goodbye! 👋 Happy watching! 🎬", 'movies': [], 'reason': None, 'suggestions': []}

    # Surprise
    if re.search(r'surprise|random|anything|don.?t know|you choose', t):
        movies = fetch_movies(28)
        import random
        pick = [random.choice(movies)] if movies else []
        return {
            'text': "🎲 Rolling the dice just for you...",
            'movies': pick,
            'reason': "Handpicked randomly — sometimes the best movies find you! 🎯",
            'suggestions': ['Another one!', '🎬 Action instead', '😂 Comedy instead'],
        }

    # Therapy mode
    therapy_key = detect_therapy(t)
    if therapy_key:
        info = THERAPY_MAP[therapy_key]
        movies = fetch_movies(info['genre'])
        return {
            'text': f"{info['msg']}\n\nHere are some movies that might help:",
            'movies': movies,
            'reason': info['reason'],
            'followUp': 'Want me to find something more specific? 💙',
            'suggestions': ['More like these', '🎭 Different mood', '😂 Something lighter'],
            'mood': therapy_key,
        }

    # Family / Couple mode
    if re.search(r'family|kids|children|parents|ghar|bachche', t):
        movies = fetch_movies(10751)
        return {
            'text': "🏠 Perfect family movie night picks!\n\nFun for all ages, no awkward scenes:",
            'movies': movies,
            'reason': "Family-friendly films everyone will enjoy 👨‍👩‍👧‍👦",
            'suggestions': ['Animation movies', 'Adventure for kids', 'Comedy for all'],
        }

    if re.search(r'couple|date night|romantic evening|girlfriend|boyfriend', t):
        movies = fetch_movies(10749)
        return {
            'text': "💑 Perfect date night picks!\n\nSet the mood with these:",
            'movies': movies,
            'reason': "Romantic films perfect for a cozy evening together 🌹",
            'suggestions': ['More romance', 'Comedy romance', 'Bollywood romance'],
        }

    # Mood detection
    mood = detect_mood(t)
    if mood:
        genre_id = MOOD_GENRE.get(mood, 28)
        movies = fetch_movies(genre_id)
        mood_msgs = {
            'sad': f"Hey, it's okay 💙 Here's something to cheer you up:",
            'happy': f"Love the energy! 🎉 Fun movies to match your vibe:",
            'stressed': f"You need a break 💆 These will help you unwind:",
            'bored': f"Boredom? Not on my watch! 😄 High-energy picks:",
            'lonely': f"Sending a virtual hug 🤗 These will keep you company:",
            'romantic': f"Feeling the love? 💕 Perfect romantic picks:",
            'thriller': f"Buckle up! 🎢 Mind-bending thrillers incoming:",
            'action': f"Let's go! 💥 Top action picks for you:",
            'comedy': f"Time to laugh! 😂 Best comedies right now:",
            'horror': f"Brave soul! 👻 Scariest picks for you:",
            'motivation': f"Let's get inspired! 🔥 Motivational films:",
            'relaxing': f"Chill mode on 😌 Easy-going films:",
            'family': f"Family time! 🏠 Perfect for everyone:",
        }
        reason_msgs = {
            'sad': "Light comedies are the best medicine 😊",
            'happy': "Upbeat picks for your amazing mood! 🌟",
            'stressed': "Light films are the best stress-busters 🌿",
            'bored': "Fast-paced films to kill boredom! ⚡",
            'lonely': "Warm films that feel like a friend 💛",
            'romantic': "Perfect for a cozy romantic evening 🌹",
            'thriller': "Mind-bending plots that keep you hooked 🎯",
            'action': "Non-stop action guaranteed! 💪",
            'comedy': "Guaranteed laughs! 😂",
            'horror': "Sleep with the lights on! 👻",
            'motivation': "These will fire you up! 🚀",
            'relaxing': "Perfect for a peaceful evening 🌙",
            'family': "Fun for all ages! 👨‍👩‍👧‍👦",
        }
        # Personalize if user has context
        personalized_note = ''
        if fav_genres and mood in ['action', 'comedy', 'thriller']:
            personalized_note = f"\n\n*Based on your love for {', '.join(fav_genres[:2])}* 🎯"

        return {
            'text': mood_msgs.get(mood, f"**{mood.title()}** picks for you 🎬") + personalized_note,
            'movies': movies,
            'reason': reason_msgs.get(mood, "Top-rated in this genre! ⭐"),
            'followUp': 'Want Hindi or English? Or a specific decade? 🎭',
            'suggestions': ['Hindi movies', 'Hollywood only', 'Under 2 hours', 'More like these'],
            'mood': mood,
        }

    # Similar to / Like
    similar_match = re.search(r'(?:like|similar to|movies? like|same as|agar|jaisi)\s+(.+)', t)
    if similar_match:
        movie_name = similar_match.group(1).strip()
        movies = fetch_movies(query=movie_name)
        return {
            'text': f"Great taste! 🎯 If you loved *{movie_name.title()}*, you'll love these:",
            'movies': movies,
            'reason': f"Similar themes, style, and emotional depth to {movie_name.title()} 🎬",
            'suggestions': ['More like this', 'Same director', 'Same genre'],
        }

    # Personalized recommendation
    if re.search(r'recommend|suggest|what should|kya dekhun|koi movie|for me|mujhe', t):
        if fav_genres:
            genre_name = fav_genres[0].lower()
            genre_id = MOOD_GENRE.get(genre_name, 28)
            movies = fetch_movies(genre_id)
            watched = ctx.get('watched_count', 0)
            return {
                'text': f"Based on your profile, {username}! 🧠\n\nYou've watched **{watched} movies** and love **{', '.join(fav_genres[:2])}**. Here's what I recommend:",
                'movies': movies,
                'reason': f"Personalized for your taste in {fav_genres[0]} 🎯",
                'followUp': 'Want me to filter by language or platform? 🌍',
                'suggestions': ['Hindi movies', 'Netflix only', 'Short movies', 'New releases'],
            }
        movies = fetch_movies(28)
        return {
            'text': "Here are some top picks for you! 🎬\n\n*Set your favorite genres in Profile for personalized picks* 🎯",
            'movies': movies,
            'reason': "Trending and highly rated right now ⭐",
            'suggestions': ['Action', 'Comedy', 'Thriller', 'Romance'],
        }

    # Watchlist help
    if re.search(r'watchlist|saved|watch later|queue', t):
        wl_count = ctx.get('watchlist_count', 0)
        if wl_count > 0:
            return {
                'text': f"You have **{wl_count} movies** saved in your watchlist! 📋\n\nHere are some trending picks to add:",
                'movies': fetch_movies(28),
                'reason': "Start with the highest-rated one tonight! 🌟",
                'suggestions': ['Show my watchlist', 'What to watch tonight', 'Remove watched'],
            }
        return {
            'text': "Your watchlist is empty! 📋\n\nLet me help you fill it up:",
            'movies': fetch_movies(28),
            'reason': "Add these to your watchlist! 🎬",
            'suggestions': ['Action movies', 'Comedy movies', 'Trending now'],
        }

    # Language preference
    if re.search(r'\bhindi\b|bollywood|hindi movie', t):
        movies = fetch_movies(query='hindi bollywood')
        return {
            'text': "🎬 Best Bollywood picks for you:",
            'movies': movies,
            'reason': "Top-rated Hindi films right now 🇮🇳",
            'suggestions': ['Romantic Bollywood', 'Action Bollywood', 'Comedy Bollywood'],
        }

    if re.search(r'\bhollywood\b|english movie|american', t):
        movies = fetch_movies(28)
        return {
            'text': "🎬 Top Hollywood picks:",
            'movies': movies,
            'reason': "Best English language films right now 🎯",
            'suggestions': ['Marvel movies', 'Oscar winners', 'Sci-Fi Hollywood'],
        }

    # Duration preference
    if re.search(r'short|under 2 hour|quick|chhoti|2 ghante', t):
        movies = fetch_movies(35)
        return {
            'text': "⏱️ Short and sweet movies (under 2 hours):",
            'movies': movies,
            'reason': "Perfect when you don't have all night! ⏰",
            'suggestions': ['Comedy shorts', 'Action shorts', 'Thriller shorts'],
        }

    # Trending / Popular
    if re.search(r'trending|popular|latest|new|hot|viral', t):
        data = tmdb_get('/trending/movie/week')
        movies = data.get('results', [])[:5]
        return {
            'text': "🔥 What's trending this week:",
            'movies': movies,
            'reason': "Most watched movies right now! 📈",
            'suggestions': ['Trending action', 'Trending comedy', 'Trending thriller'],
        }

    # Top rated
    if re.search(r'best|top rated|highest rated|must watch|classic', t):
        data = tmdb_get('/movie/top_rated')
        movies = data.get('results', [])[:5]
        return {
            'text': "⭐ All-time greatest movies:",
            'movies': movies,
            'reason': "Critically acclaimed masterpieces you must watch! 🏆",
            'suggestions': ['Best action', 'Best drama', 'Best comedy'],
        }

    # Fallback — search
    movies = fetch_movies(query=text)
    if movies:
        return {
            'text': f"Here's what I found for **\"{text}\"** 🔍",
            'movies': movies,
            'reason': "Best matches for your search 🎯",
            'suggestions': ['More results', 'Similar movies', 'Different genre'],
        }

    return {
        'text': "Hmm, I'm not sure about that 🤔\n\nTry asking:\n• *\"I'm feeling sad\"*\n• *\"Movies like Inception\"*\n• *\"Best thriller movies\"*\n• *\"Surprise me\"*\n• *\"Bhai mast comedy bata\"*",
        'movies': [],
        'reason': None,
        'suggestions': ['😂 Comedy', '🎬 Action', '💔 Emotional', '🎲 Surprise Me'],
    }


@api_view(['POST'])
@permission_classes([AllowAny])
def ai_chat(request):
    text = request.data.get('message', '').strip()
    history = request.data.get('history', [])

    if not text:
        return Response({'error': 'Message required'}, status=400)

    if len(text) > 500:
        return Response({'error': 'Message too long'}, status=400)

    user_context = get_user_context(request.user)
    response = build_ai_response(text, user_context, history)

    # Format movies for frontend
    movies_out = []
    for m in response.get('movies', []):
        if m and m.get('id'):
            movies_out.append({
                'id': m['id'],
                'title': m.get('title', ''),
                'poster_path': m.get('poster_path'),
                'vote_average': m.get('vote_average', 0),
                'release_date': m.get('release_date', ''),
                'overview': m.get('overview', '')[:120],
            })

    return Response({
        'text': response.get('text', ''),
        'movies': movies_out,
        'reason': response.get('reason'),
        'followUp': response.get('followUp'),
        'suggestions': response.get('suggestions', []),
        'mood': response.get('mood'),
    })
