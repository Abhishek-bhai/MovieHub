import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchMovies } from '../api';
import MovieCard from '../components/MovieCard';
import { SkeletonGrid, SlowNetworkCard, CachedDataBanner } from '../components/NetworkErrorSystem';
import { getFromOfflineCache, getCacheTimestamp, useNetworkStatus } from '../hooks/useNetworkStatus';

export default function Search() {
  const [params] = useSearchParams();
  const query = params.get('q') || '';
  const { isOnline } = useNetworkStatus();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSlowNetwork, setIsSlowNetwork] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [cacheTime, setCacheTime] = useState(null);

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const sig = controller.signal;
    setLoading(true);
    setFromCache(false);
    setIsSlowNetwork(false);

    const slowTimer = setTimeout(() => setIsSlowNetwork(true), 8000);

    if (!isOnline) {
      const cached = getFromOfflineCache(`search_${query}`);
      if (cached) {
        setResults(cached);
        setFromCache(true);
        setCacheTime(getCacheTimestamp(`search_${query}`));
      } else {
        setResults([]);
      }
      setLoading(false);
      clearTimeout(slowTimer);
      return () => controller.abort();
    }

    searchMovies(query, sig)
      .then((res) => {
        clearTimeout(slowTimer);
        const data = Array.isArray(res.data) ? res.data : (res.data?.results || []);
        setResults(data);
        setLoading(false);
      })
      .catch(() => {
        clearTimeout(slowTimer);
        const cached = getFromOfflineCache(`search_${query}`);
        if (cached) {
          setResults(cached);
          setFromCache(true);
          setCacheTime(getCacheTimestamp(`search_${query}`));
        }
        setLoading(false);
      });

    return () => { clearTimeout(slowTimer); controller.abort(); };
  }, [query, isOnline]);

  return (
    <div className="min-h-screen bg-netflix-dark pt-24 px-8">
      <h1 className="text-2xl font-bold text-white mb-2">
        Search Results for <span className="text-netflix-red">"{query}"</span>
      </h1>
      <p className="text-gray-400 text-sm mb-6">{results.length} movies found</p>

      {fromCache && <CachedDataBanner savedAt={cacheTime} />}

      {loading ? (
        isSlowNetwork
          ? <SlowNetworkCard onRetry={() => window.location.reload()} />
          : <SkeletonGrid count={12} />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {results.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
          </div>
          {results.length === 0 && (
            <div className="text-center py-20">
              <p className="text-gray-400 text-lg">No movies found for "{query}"</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
