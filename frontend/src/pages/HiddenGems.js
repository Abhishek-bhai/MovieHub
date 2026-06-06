import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { getHiddenGems } from '../api';
import { getPosterUrl } from '../utils';
import { StarFillIcon, FilmIcon } from '../components/icons';

const GemIcon = ({ size = 22, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M6 3h12l4 6-10 12L2 9l4-6z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M2 9h20M6 3l3 6m6-6l-3 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const FILTERS = [
  { label: 'All',        genre: null },
  { label: '🎭 Drama',   genre: 18 },
  { label: '😂 Comedy',  genre: 35 },
  { label: '🔍 Mystery', genre: 9648 },
  { label: '🌍 Foreign', genre: null, lang: 'fr' },
  { label: '🎬 Indie',   genre: 10402 },
];

function MovieCard({ movie, index }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }} whileHover={{ y: -4 }}
      className="rounded-2xl overflow-hidden group"
      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
      <Link to={`/movie/${movie.id}`}>
        <div className="relative">
          {movie.poster_path ? (
            <img src={getPosterUrl(movie.poster_path)} alt={movie.title}
              className="w-full h-52 object-cover group-hover:brightness-110 transition-all duration-300" />
          ) : (
            <div className="w-full h-52 bg-zinc-800 flex items-center justify-center">
              <FilmIcon size={28} className="text-gray-600" />
            </div>
          )}
          {/* Hidden gem badge */}
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold"
            style={{ background: 'rgba(0,0,0,0.75)', border: '1px solid rgba(250,204,21,0.4)', color: '#facc15' }}>
            💎 Hidden Gem
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
      </Link>
      <div className="p-3">
        <p className="text-white font-semibold text-xs line-clamp-2 mb-2">{movie.title}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <StarFillIcon size={10} className="text-yellow-400" />
            <span className="text-yellow-400 text-[10px] font-bold">{movie.vote_average?.toFixed(1)}</span>
          </div>
          <span className="text-gray-600 text-[10px]">{movie.release_date?.split('-')[0]}</span>
        </div>
        <div className="mt-2 w-full rounded-full h-1" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div className="h-1 rounded-full" style={{ width: `${(movie.vote_average / 10) * 100}%`, background: 'linear-gradient(90deg,#facc15,#f97316)' }} />
        </div>
        <p className="text-gray-600 text-[9px] mt-1">{movie.vote_count?.toLocaleString()} ratings</p>
      </div>
    </motion.div>
  );
}

export default function HiddenGems() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState(0);

  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    const f = FILTERS[activeFilter];
    getHiddenGems(f.genre, f.lang, controller.signal).then(res => {
      setMovies(res.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
    return () => controller.abort();
  }, [activeFilter]);

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-20 px-4 md:px-8 pb-16">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(250,204,21,0.1)', border: '1px solid rgba(250,204,21,0.25)' }}>
            <GemIcon size={20} className="text-yellow-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Hidden Gems 💎</h1>
            <p className="text-gray-500 text-sm">Underrated masterpieces most people haven't discovered yet</p>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap mb-6">
        {FILTERS.map((f, i) => (
          <button key={f.label} onClick={() => setActiveFilter(i)}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
            style={{
              background: activeFilter === i ? 'rgba(250,204,21,0.15)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${activeFilter === i ? 'rgba(250,204,21,0.4)' : 'rgba(255,255,255,0.08)'}`,
              color: activeFilter === i ? '#facc15' : '#6b7280',
            }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array(10).fill(0).map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden animate-pulse" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <div className="h-52 bg-zinc-800" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-zinc-700 rounded w-3/4" />
                <div className="h-2 bg-zinc-800 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {movies.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
        </div>
      )}
    </div>
  );
}
