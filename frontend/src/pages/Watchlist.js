import { useEffect, useState } from 'react';
import { getWatchlist, getMovieDetail } from '../api';
import { useAuth } from '../context/AuthContext';
import MovieCard from '../components/MovieCard';
import { Link } from 'react-router-dom';
import { BookmarkIcon, FilmIcon } from '../components/icons';
import { SkeletonGrid, SlowNetworkCard, CachedDataBanner } from '../components/NetworkErrorSystem';
import { getFromOfflineCache, getCacheTimestamp } from '../hooks/useNetworkStatus';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

export default function Watchlist() {
  const { user } = useAuth();
  const { isOnline } = useNetworkStatus();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSlowNetwork, setIsSlowNetwork] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [cacheTime, setCacheTime] = useState(null);

  useEffect(() => {
    if (!user) return;

    // Slow-network timer
    const slowTimer = setTimeout(() => setIsSlowNetwork(true), 8000);

    if (!isOnline) {
      // Serve from cache immediately
      const cached = getFromOfflineCache('watchlist');
      if (cached) {
        setMovies(cached.map((item) => ({ id: item.movie_id })));
        setFromCache(true);
        setCacheTime(getCacheTimestamp('watchlist'));
      }
      setLoading(false);
      clearTimeout(slowTimer);
      return;
    }

    getWatchlist()
      .then(async (res) => {
        clearTimeout(slowTimer);
        const details = await Promise.all(res.data.map((item) => getMovieDetail(item.movie_id)));
        setMovies(details.map((d) => d.data).filter(Boolean));
        setLoading(false);
      })
      .catch(() => {
        clearTimeout(slowTimer);
        // Fallback to cache on error
        const cached = getFromOfflineCache('watchlist');
        if (cached) {
          setMovies(cached.map((item) => ({ id: item.movie_id })));
          setFromCache(true);
          setCacheTime(getCacheTimestamp('watchlist'));
        }
        setLoading(false);
      });

    return () => clearTimeout(slowTimer);
  }, [user, isOnline]);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Login to see your watchlist</h2>
          <Link to="/login" className="bg-netflix-red px-6 py-3 rounded-xl font-bold text-white hover:bg-red-700 transition">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-24 px-6 md:px-10 pb-16">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'rgba(229,9,20,0.15)', border: '1px solid rgba(229,9,20,0.25)' }}>
          <BookmarkIcon size={18} className="text-netflix-red" />
        </div>
        <h1 className="text-3xl font-black text-white">My Watchlist</h1>
      </div>
      <p className="text-gray-500 text-sm mb-6 ml-12">{movies.length} movies saved</p>

      {fromCache && <CachedDataBanner savedAt={cacheTime} />}

      {loading ? (
        isSlowNetwork
          ? <SlowNetworkCard onRetry={() => window.location.reload()} />
          : <SkeletonGrid count={6} />
      ) : movies.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <FilmIcon size={28} className="text-gray-600" />
          </div>
          <p className="text-gray-500 text-lg mb-4">Your watchlist is empty</p>
          <Link to="/" className="bg-netflix-red px-6 py-3 rounded-xl font-bold text-white hover:bg-red-700 transition">
            Browse Movies
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {movies.map((movie) => movie?.id && <MovieCard key={movie.id} movie={movie} inWatchlist={true} />)}
        </div>
      )}
    </div>
  );
}
