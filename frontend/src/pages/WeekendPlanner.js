import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { getMoodMovies, getTrending } from '../api';
import { getPosterUrl } from '../utils';
import { StarFillIcon, FilmIcon } from '../components/icons';

const CalendarIcon = ({ size = 22, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const MOODS    = [{ v: 'happy', l: '😄 Fun & Light' }, { v: 'excited', l: '⚡ Action' }, { v: 'romantic', l: '💕 Romance' }, { v: 'thriller', l: '😱 Thriller' }, { v: 'sad', l: '💙 Emotional' }];
const GROUPS   = [{ v: 'solo', l: '🧍 Solo' }, { v: 'couple', l: '👫 Couple' }, { v: 'friends', l: '👥 Friends' }, { v: 'family', l: '👨‍👩‍👧 Family' }];
const DURATION = [{ v: 2, l: '2 hrs' }, { v: 4, l: '4 hrs' }, { v: 6, l: '6 hrs (Binge)' }, { v: 8, l: '8 hrs (Marathon)' }];

function PlanCard({ movie, slot }) {
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
      className="flex gap-3 p-3 rounded-2xl"
      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div className="text-center flex-shrink-0 w-14">
        <p className="text-gray-500 text-[10px]">Slot {slot}</p>
        <p className="text-netflix-red font-bold text-xs">{slot === 1 ? '7 PM' : slot === 2 ? '9 PM' : slot === 3 ? '11 PM' : '1 AM'}</p>
      </div>
      <Link to={`/movie/${movie.id}`} className="flex gap-3 flex-1 min-w-0">
        {movie.poster_path ? (
          <img src={getPosterUrl(movie.poster_path)} alt={movie.title}
            className="w-12 h-16 object-cover rounded-xl flex-shrink-0" />
        ) : (
          <div className="w-12 h-16 bg-zinc-800 rounded-xl flex items-center justify-center flex-shrink-0">
            <FilmIcon size={16} className="text-gray-600" />
          </div>
        )}
        <div className="min-w-0">
          <p className="text-white font-semibold text-sm line-clamp-2">{movie.title}</p>
          <div className="flex items-center gap-1 mt-1">
            <StarFillIcon size={10} className="text-yellow-400" />
            <span className="text-yellow-400 text-xs">{movie.vote_average?.toFixed(1)}</span>
            <span className="text-gray-600 text-xs ml-1">~2h</span>
          </div>
          <p className="text-gray-600 text-[10px] mt-1 line-clamp-2">{movie.overview?.slice(0, 80)}...</p>
        </div>
      </Link>
    </motion.div>
  );
}

export default function WeekendPlanner() {
  const [mood, setMood]         = useState('happy');
  const [group, setGroup]       = useState('solo');
  const [hours, setHours]       = useState(4);
  const [plan, setPlan]         = useState([]);
  const [loading, setLoading]   = useState(false);
  const [generated, setGenerated] = useState(false);

  const generate = async () => {
    setLoading(true);
    setGenerated(false);
    try {
      const moodToUse = group === 'family' ? 'family' : mood;
      const controller = new AbortController();
      const [r1, r2] = await Promise.all([
        getMoodMovies(moodToUse, controller.signal),
        getTrending(controller.signal)
      ]);
      const pool = [...(r1.data || []), ...(r2.data || [])];
      const unique = pool.filter((m, i, a) => m?.id && a.findIndex(x => x.id === m.id) === i);
      const shuffled = unique.sort(() => Math.random() - 0.5);
      const count = Math.min(Math.floor(hours / 2), 4);
      setPlan(shuffled.slice(0, count));
      setGenerated(true);
    } catch { setPlan([]); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-20 px-4 md:px-8 pb-16 max-w-3xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(229,9,20,0.15)', border: '1px solid rgba(229,9,20,0.3)' }}>
            <CalendarIcon size={20} className="text-netflix-red" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Weekend Planner 📅</h1>
            <p className="text-gray-500 text-sm">AI-curated binge plan just for your weekend</p>
          </div>
        </div>
      </motion.div>

      {/* Config Card */}
      <div className="rounded-2xl p-6 mb-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>

        {/* Mood */}
        <div className="mb-5">
          <p className="text-white font-semibold text-sm mb-3">What's the vibe?</p>
          <div className="flex gap-2 flex-wrap">
            {MOODS.map(({ v, l }) => (
              <button key={v} onClick={() => setMood(v)}
                className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
                style={{
                  background: mood === v ? 'rgba(229,9,20,0.2)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${mood === v ? 'rgba(229,9,20,0.5)' : 'rgba(255,255,255,0.08)'}`,
                  color: mood === v ? '#E50914' : '#9ca3af',
                }}>{l}</button>
            ))}
          </div>
        </div>

        {/* Group */}
        <div className="mb-5">
          <p className="text-white font-semibold text-sm mb-3">Who's watching?</p>
          <div className="flex gap-2 flex-wrap">
            {GROUPS.map(({ v, l }) => (
              <button key={v} onClick={() => setGroup(v)}
                className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
                style={{
                  background: group === v ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${group === v ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.08)'}`,
                  color: group === v ? '#818cf8' : '#9ca3af',
                }}>{l}</button>
            ))}
          </div>
        </div>

        {/* Duration */}
        <div className="mb-6">
          <p className="text-white font-semibold text-sm mb-3">How long?</p>
          <div className="flex gap-2 flex-wrap">
            {DURATION.map(({ v, l }) => (
              <button key={v} onClick={() => setHours(v)}
                className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
                style={{
                  background: hours === v ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${hours === v ? 'rgba(34,197,94,0.5)' : 'rgba(255,255,255,0.08)'}`,
                  color: hours === v ? '#22c55e' : '#9ca3af',
                }}>{l}</button>
            ))}
          </div>
        </div>

        <button onClick={generate} disabled={loading}
          className="w-full py-3 rounded-xl font-bold text-white text-sm transition-all hover:opacity-90 active:scale-98 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg,#E50914,#b20710)' }}>
          {loading ? '🎬 Building your plan...' : '✨ Generate My Weekend Plan'}
        </button>
      </div>

      {/* Plan */}
      <AnimatePresence>
        {generated && plan.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1.5 h-5 rounded-full bg-netflix-red" />
              <h2 className="text-white font-bold">Your Weekend Plan 🎬</h2>
              <span className="text-gray-500 text-sm">({plan.length} movies · ~{plan.length * 2}h)</span>
            </div>
            <div className="flex flex-col gap-3">
              {plan.map((m, i) => <PlanCard key={m.id} movie={m} slot={i + 1} />)}
            </div>
            <div className="mt-4 p-4 rounded-2xl text-center"
              style={{ background: 'rgba(229,9,20,0.06)', border: '1px solid rgba(229,9,20,0.15)' }}>
              <p className="text-gray-400 text-sm">🍿 Total watch time: ~{plan.length * 2} hours</p>
              <p className="text-gray-600 text-xs mt-1">Don't forget the popcorn!</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
