import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { getUpcoming } from '../api';
import { getPosterUrl } from '../utils';
import { CalendarIcon, BellIcon, StarFillIcon, FilmIcon } from '../components/icons';

function SkeletonCard() {
  return (
    <div className="rounded-2xl overflow-hidden animate-pulse" style={{ background: 'rgba(255,255,255,0.04)' }}>
      <div className="h-56 bg-zinc-800" />
      <div className="p-3 space-y-2">
        <div className="h-3 bg-zinc-700 rounded w-3/4" />
        <div className="h-2 bg-zinc-800 rounded w-1/2" />
      </div>
    </div>
  );
}

export default function UpcomingMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reminded, setReminded] = useState(() => JSON.parse(localStorage.getItem('reminders') || '[]'));

  useEffect(() => {
    const controller = new AbortController();
    getUpcoming(controller.signal).then(res => {
      setMovies(res.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const toggleReminder = (id) => {
    setReminded(prev => {
      const updated = prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id];
      localStorage.setItem('reminders', JSON.stringify(updated));
      return updated;
    });
  };

  const grouped = movies.reduce((acc, m) => {
    const month = m.release_date ? new Date(m.release_date).toLocaleString('default', { month: 'long', year: 'numeric' }) : 'TBA';
    if (!acc[month]) acc[month] = [];
    acc[month].push(m);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-20 px-4 md:px-8 pb-16">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(229,9,20,0.15)', border: '1px solid rgba(229,9,20,0.3)' }}>
            <CalendarIcon size={20} className="text-netflix-red" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Movie Calendar</h1>
            <p className="text-gray-500 text-sm">Upcoming releases — set reminders so you never miss a drop</p>
          </div>
        </div>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array(10).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        Object.entries(grouped).map(([month, films]) => (
          <div key={month} className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1.5 h-5 rounded-full" style={{ background: '#E50914' }} />
              <h2 className="text-white font-bold text-lg">{month}</h2>
              <span className="text-gray-600 text-sm">({films.length} movies)</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {films.map((m, i) => (
                <motion.div key={m.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-2xl overflow-hidden group relative"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <Link to={`/movie/${m.id}`}>
                    {m.poster_path ? (
                      <img src={getPosterUrl(m.poster_path)} alt={m.title}
                        className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-56 flex items-center justify-center bg-zinc-800">
                        <FilmIcon size={32} className="text-gray-600" />
                      </div>
                    )}
                  </Link>

                  {/* Reminder button */}
                  <button onClick={() => toggleReminder(m.id)}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all"
                    style={{
                      background: reminded.includes(m.id) ? '#E50914' : 'rgba(0,0,0,0.6)',
                      border: '1px solid rgba(255,255,255,0.15)',
                    }}>
                    <BellIcon size={13} className="text-white" />
                  </button>

                  <div className="p-3">
                    <p className="text-white font-semibold text-xs line-clamp-2 mb-1">{m.title}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 text-[10px]">
                        {m.release_date ? new Date(m.release_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'TBA'}
                      </span>
                      {m.vote_average > 0 && (
                        <div className="flex items-center gap-1">
                          <StarFillIcon size={9} className="text-yellow-400" />
                          <span className="text-yellow-400 text-[10px] font-bold">{m.vote_average.toFixed(1)}</span>
                        </div>
                      )}
                    </div>
                    {reminded.includes(m.id) && (
                      <p className="text-[9px] text-red-400 mt-1">🔔 Reminder set</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
