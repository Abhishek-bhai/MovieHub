import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchMovies } from '../api';
import MovieCard from '../components/MovieCard';

export default function Search() {
  const [params] = useSearchParams();
  const query = params.get('q') || '';
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    searchMovies(query).then((res) => {
      setResults(res.data || []);
      setLoading(false);
    });
  }, [query]);

  return (
    <div className="min-h-screen bg-netflix-dark pt-24 px-8">
      <h1 className="text-2xl font-bold text-white mb-2">
        Search Results for <span className="text-netflix-red">"{query}"</span>
      </h1>
      <p className="text-gray-400 text-sm mb-8">{results.length} movies found</p>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(12)].map((_, i) => <div key={i} className="h-64 bg-zinc-800 rounded-lg animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {results.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
        </div>
      )}

      {!loading && results.length === 0 && (
        <div className="text-center py-20">
          <p className="text-gray-400 text-lg">No movies found for "{query}"</p>
        </div>
      )}
    </div>
  );
}
