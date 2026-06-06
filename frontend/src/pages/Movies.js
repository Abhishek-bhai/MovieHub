import { useEffect, useState } from 'react';
import { getGenres, getByGenre, getTrending } from '../api';
import MovieCard from '../components/MovieCard';
import { FilmIcon, TrendingUpIcon } from '../components/icons';

export default function Movies() {
  const [genres, setGenres] = useState([]);
  const [movies, setMovies] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [selectedGenreName, setSelectedGenreName] = useState('Trending');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const sig = controller.signal;
    Promise.all([getGenres(sig), getTrending(sig)]).then(([g, t]) => {
      const genres = Array.isArray(g.data) ? g.data : (g.data?.genres || []);
      const movies = Array.isArray(t.data) ? t.data : (t.data?.results || []);
      setGenres(genres);
      setMovies(movies);
      setLoading(false);
    });
    return () => controller.abort();
  }, []);

  const handleGenre = async (genre) => {
    setLoading(true);
    setSelectedGenre(genre.id);
    setSelectedGenreName(genre.name);
    const res = await getByGenre(genre.id);
    setMovies(res.data || []);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-24 px-6 md:px-10 pb-16">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'rgba(229,9,20,0.15)', border: '1px solid rgba(229,9,20,0.25)' }}>
          <FilmIcon size={18} className="text-netflix-red" />
        </div>
        <h1 className="text-3xl font-black text-white">Browse Movies</h1>
      </div>

      {/* Genre Filter */}
      <div className="flex gap-2 flex-wrap mb-8">
        <button
          onClick={() => { setSelectedGenre(null); setSelectedGenreName('Trending'); getTrending().then(r => setMovies(r.data || [])); }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition"
          style={{
            background: !selectedGenre ? 'rgba(229,9,20,0.2)' : 'rgba(255,255,255,0.06)',
            border: `1px solid ${!selectedGenre ? 'rgba(229,9,20,0.4)' : 'rgba(255,255,255,0.08)'}`,
            color: !selectedGenre ? '#E50914' : '#9ca3af',
          }}
        >
          <TrendingUpIcon size={13} />
          Trending
        </button>
        {genres.map((g) => (
          <button key={g.id} onClick={() => handleGenre(g)}
            className="px-4 py-2 rounded-xl text-sm font-medium transition"
            style={{
              background: selectedGenre === g.id ? 'rgba(229,9,20,0.2)' : 'rgba(255,255,255,0.06)',
              border: `1px solid ${selectedGenre === g.id ? 'rgba(229,9,20,0.4)' : 'rgba(255,255,255,0.08)'}`,
              color: selectedGenre === g.id ? '#E50914' : '#9ca3af',
            }}
          >
            {g.name}
          </button>
        ))}
      </div>

      <p className="text-gray-500 text-sm mb-6">{selectedGenreName} — {movies.length} movies</p>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(12)].map((_, i) => <div key={i} className="h-64 bg-zinc-800/60 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {movies.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
        </div>
      )}
    </div>
  );
}
