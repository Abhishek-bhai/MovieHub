import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Plus, Check, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { StarIcon, FilmIcon } from '../components/icons';
import { getMovieDetail, toggleWatchlist, addHistory, getSimilar } from '../api';
import { getPosterUrl, getBackdropUrl, getRatingColor } from '../utils';
import { getOTTLinks } from '../utils/ott';
import MovieRow from '../components/MovieRow';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function MovieDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showOTT, setShowOTT] = useState(false);
  const [showFullOverview, setShowFullOverview] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const controller = new AbortController();
    const sig = controller.signal;
    setLoading(true);
    Promise.all([getMovieDetail(id), getSimilar(id, sig)]).then(([m, s]) => {
      setMovie(m.data);
      setSimilar(Array.isArray(s.data) ? s.data : (s.data?.results || []));
      setLoading(false);
    });
    return () => controller.abort();
  }, [id]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!user || !id) return;
    let ignore = false;
    addHistory(parseInt(id)).catch(() => {});
    return () => { ignore = true; };
  }, [id]);

  const handleWatchlist = async () => {
    if (!user) { toast.error('Please login first!'); return; }
    const res = await toggleWatchlist(movie.id);
    setSaved(res.data.status === 'added');
    toast.success(res.data.status === 'added' ? 'Added to watchlist!' : 'Removed!');
  };

  // ── Skeleton ─────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f0f]">
        <div className="h-[70vh] bg-zinc-900 animate-pulse" />
        <div className="px-8 -mt-32 relative z-10 max-w-6xl mx-auto">
          <div className="flex gap-8">
            <div className="w-48 h-72 bg-zinc-800 rounded-2xl animate-pulse flex-shrink-0 hidden md:block" />
            <div className="flex-1 pt-20 space-y-4">
              <div className="h-10 w-80 bg-zinc-800 rounded-xl animate-pulse" />
              <div className="h-4 w-48 bg-zinc-800 rounded animate-pulse" />
              <div className="h-20 w-full bg-zinc-800 rounded-xl animate-pulse" />
              <div className="flex gap-3">
                <div className="h-12 w-36 bg-zinc-800 rounded-xl animate-pulse" />
                <div className="h-12 w-36 bg-zinc-800 rounded-xl animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!movie) return null;

  const trailer = movie.videos?.results?.find((v) => v.type === 'Trailer' && v.site === 'YouTube');
  const cast = movie.credits?.cast?.slice(0, 10) || [];
  const ottLinks = getOTTLinks(movie.title);
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : null;
  const year = movie.release_date?.split('-')[0];
  const overview = movie.overview || '';
  const shortOverview = overview.length > 200 ? overview.slice(0, 200) + '...' : overview;

  return (
    <div className="min-h-screen bg-[#0f0f0f]">

      {/* ── Hero Backdrop ─────────────────────────────────────── */}
      <div className="relative h-[75vh] overflow-hidden">
        <img
          src={getBackdropUrl(movie.backdrop_path) || getPosterUrl(movie.poster_path)}
          alt={movie.title}
          className="w-full h-full object-cover object-top"
        />
        {/* Multi-layer gradient - Netflix style */}
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(77deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.4) 50%, transparent 100%)'
        }} />
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(180deg, transparent 50%, rgba(15,15,15,0.8) 80%, #0f0f0f 100%)'
        }} />
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(0deg, #0f0f0f 0%, transparent 15%)'
        }} />
      </div>

      {/* ── Main Content ──────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-6 md:px-10 -mt-56 relative z-10 pb-20">
        <div className="flex gap-8 items-end mb-8">

          {/* Poster */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="hidden md:block flex-shrink-0"
          >
            <img
              src={getPosterUrl(movie.poster_path)}
              alt={movie.title}
              className="w-44 h-64 object-cover rounded-2xl"
              style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.06)' }}
            />
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex-1"
          >
            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-black text-white mb-3 leading-tight tracking-tight">
              {movie.title}
            </h1>

            {/* Meta row */}
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <span className={`flex items-center gap-1.5 font-bold text-sm ${getRatingColor(movie.vote_average)}`}>
                <StarIcon size={14} filled className={getRatingColor(movie.vote_average)} />
                {movie.vote_average?.toFixed(1)}
                <span className="text-gray-500 font-normal">({movie.vote_count?.toLocaleString()})</span>
              </span>
              {year && <span className="text-gray-400 text-sm">{year}</span>}
              {runtime && (
                <span className="text-gray-400 text-sm px-2 py-0.5 rounded"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  {runtime}
                </span>
              )}
              {movie.adult && (
                <span className="text-xs font-bold px-2 py-0.5 rounded border border-gray-500 text-gray-400">18+</span>
              )}
            </div>

            {/* Genres */}
            <div className="flex gap-2 flex-wrap mb-4">
              {movie.genres?.map((g) => (
                <span key={g.id} className="text-xs font-medium px-3 py-1 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)', color: '#ccc' }}>
                  {g.name}
                </span>
              ))}
            </div>

            {/* Overview */}
            <div className="mb-6 max-w-2xl">
              <p className="text-gray-300 text-sm leading-relaxed">
                {showFullOverview ? overview : shortOverview}
              </p>
              {overview.length > 200 && (
                <button onClick={() => setShowFullOverview(!showFullOverview)}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-white mt-1 transition">
                  {showFullOverview ? <><ChevronUp size={12} /> Less</> : <><ChevronDown size={12} /> More</>}
                </button>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 flex-wrap">
              {/* Trailer */}
              {trailer && (
                <a href={`https://youtube.com/watch?v=${trailer.key}`}
                  target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 px-7 py-3 rounded-xl font-bold text-sm transition hover:opacity-90 active:scale-95"
                  style={{ background: '#fff', color: '#000' }}
                >
                  <Play size={16} fill="#000" strokeWidth={0} /> Watch Trailer
                </a>
              )}

              {/* Watch Now - OTT */}
              <button onClick={() => setShowOTT(!showOTT)}
                className="flex items-center gap-2 px-7 py-3 rounded-xl font-bold text-sm transition hover:opacity-90 active:scale-95"
                style={{
                  background: 'linear-gradient(135deg, #E50914, #b20710)',
                  color: '#fff',
                  boxShadow: '0 0 20px rgba(229,9,20,0.35)',
                }}
              >
                <Play size={16} fill="#fff" strokeWidth={0} /> Watch Now
              </button>

              {/* Watchlist */}
              <button onClick={handleWatchlist}
                className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition hover:bg-white/15 active:scale-95"
                style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff' }}
              >
                {saved ? <Check size={16} className="text-green-400" strokeWidth={2.5} /> : <Plus size={16} strokeWidth={2.5} />}
                {saved ? 'Saved' : 'My List'}
              </button>
            </div>
          </motion.div>
        </div>

        {/* ── OTT Platform Panel ──────────────────────────────── */}
        <AnimatePresence>
          {showOTT && (
            <motion.div
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mb-10 overflow-hidden"
            >
              <div className="rounded-2xl p-6"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <FilmIcon size={18} className="text-netflix-red" />
                  <h3 className="text-white font-bold text-base">Where to Watch</h3>
                  <span className="text-gray-500 text-xs ml-1">— Search "{movie.title}" on these platforms</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {ottLinks.map((ott) => (
                    <a key={ott.name} href={ott.url} target="_blank" rel="noreferrer"
                      className="flex items-center gap-3 px-4 py-3 rounded-xl transition hover:scale-105 active:scale-95 group"
                      style={{ background: ott.bg, border: `1px solid ${ott.border}` }}
                    >
                      <ott.icon />
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold text-xs truncate">{ott.name}</p>
                        <p className="text-gray-500 text-xs">Search</p>
                      </div>
                      <ExternalLink size={12} className="text-gray-500 group-hover:text-white transition flex-shrink-0" />
                    </a>
                  ))}
                </div>
                <p className="text-gray-600 text-xs mt-3">
                  * Availability may vary by region. Links will search for this title on each platform.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Cast ────────────────────────────────────────────── */}
        {cast.length > 0 && (
          <div className="mb-10">
            <h2 className="text-white font-bold text-lg mb-4">Cast</h2>
            <div className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
              {cast.map((c) => (
                <div key={c.id} className="flex-shrink-0 text-center w-20 group">
                  <div className="relative mx-auto w-16 h-16 mb-2">
                    <img
                      src={c.profile_path
                        ? `https://image.tmdb.org/t/p/w185${c.profile_path}`
                        : `https://placehold.co/80x80/1c1c1c/555?text=${c.name?.[0] || '?'}`}
                      alt={c.name}
                      className="w-16 h-16 rounded-full object-cover ring-2 ring-transparent group-hover:ring-netflix-red transition-all duration-200"
                    />
                  </div>
                  <p className="text-white text-xs font-semibold truncate">{c.name}</p>
                  <p className="text-gray-500 text-xs truncate">{c.character}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Movie Info Grid ──────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Status', value: movie.status },
            { label: 'Language', value: movie.original_language?.toUpperCase() },
            { label: 'Budget', value: movie.budget > 0 ? `$${(movie.budget / 1e6).toFixed(0)}M` : 'N/A' },
            { label: 'Revenue', value: movie.revenue > 0 ? `$${(movie.revenue / 1e6).toFixed(0)}M` : 'N/A' },
          ].map(({ label, value }) => value && (
            <div key={label} className="rounded-xl p-4"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <p className="text-gray-500 text-xs mb-1">{label}</p>
              <p className="text-white font-semibold text-sm">{value}</p>
            </div>
          ))}
        </div>

        {/* ── Similar Movies ───────────────────────────────────── */}
        <MovieRow title="More Like This" movies={similar} />
      </div>
    </div>
  );
}
