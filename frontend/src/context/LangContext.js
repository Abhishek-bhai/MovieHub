import { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    home: 'Home', movies: 'Movies', forYou: 'For You', watchlist: 'Watchlist',
    signIn: 'Sign In', signOut: 'Sign Out', profile: 'My Profile',
    trending: '🔥 Trending Now', topRated: '⭐ Top Rated',
    mood: "🎭 What's Your Mood Today?", watchNow: 'Watch Now',
    surpriseMe: 'Surprise Me', searchPlaceholder: 'Search movies...',
    addedWatchlist: 'Added to watchlist!', removedWatchlist: 'Removed from watchlist!',
    loginFirst: 'Please login first!', watchTrailer: 'Watch Trailer',
    similarMovies: 'Similar Movies', cast: 'Cast', dashboard: '📊 Dashboard',
    recommended: 'Recommended for You', noMovies: 'No movies found',
  },
  hi: {
    home: 'होम', movies: 'फिल्में', forYou: 'आपके लिए', watchlist: 'वॉचलिस्ट',
    signIn: 'साइन इन', signOut: 'साइन आउट', profile: 'मेरी प्रोफाइल',
    trending: '🔥 ट्रेंडिंग', topRated: '⭐ टॉप रेटेड',
    mood: '🎭 आज आपका मूड कैसा है?', watchNow: 'अभी देखें',
    surpriseMe: 'सरप्राइज करो', searchPlaceholder: 'फिल्म खोजें...',
    addedWatchlist: 'वॉचलिस्ट में जोड़ा!', removedWatchlist: 'हटा दिया!',
    loginFirst: 'पहले लॉगिन करें!', watchTrailer: 'ट्रेलर देखें',
    similarMovies: 'मिलती-जुलती फिल्में', cast: 'कलाकार', dashboard: '📊 डैशबोर्ड',
    recommended: 'आपके लिए सुझाव', noMovies: 'कोई फिल्म नहीं मिली',
  }
};

const LangContext = createContext();

export const LangProvider = ({ children }) => {
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'en');

  const toggleLang = () => {
    const newLang = lang === 'en' ? 'hi' : 'en';
    setLang(newLang);
    localStorage.setItem('lang', newLang);
  };

  const t = (key) => translations[lang][key] || translations['en'][key] || key;

  return (
    <LangContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LangContext.Provider>
  );
};

export const useLang = () => useContext(LangContext);
