import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { getTrending, getTopRated, getMoodMovies, surpriseMe, getByGenre, getPersonalized } from '../api';
import MovieRow from '../components/MovieRow';
import { getBackdropUrl, getPosterUrl } from '../utils';
import { useAuth } from '../context/AuthContext';
import {
  PlayIcon, ShuffleIcon, TrendingUpIcon, StarFillIcon, ZapIcon,
  SmileIcon, FrownIcon, AlertTriangleIcon, SwordIcon, RocketIcon,
  PaletteIcon, GridIcon, ChevronRightIcon, SparklesIcon, HeartIcon
} from '../components/icons';
import toast from 'react-hot-toast';

const MOODS = [
  { label: 'Happy',     value: 'happy',     icon: SmileIcon,         color: '#facc15' },
  { label: 'Sad',       value: 'sad',        icon: FrownIcon,         color: '#60a5fa' },
  { label: 'Excited',   value: 'excited',    icon: ZapIcon,           color: '#f97316' },
  { label: 'Scared',    value: 'scared',     icon: AlertTriangleIcon, color: '#a78bfa' },
  { label: 'Romantic',  value: 'romantic',   icon: HeartIcon,         color: '#f472b6' },
  { label: 'Thriller',  value: 'thriller',   icon: SwordIcon,         color: '#94a3b8' },
  { label: 'Adventure', value: 'adventure',  icon: CompassIcon,       color: '#34d399' },
];

// inline compass since it's used only here
function CompassIcon({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6"/>
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill="currentColor"/>
    </svg>
  );
}

const SECTIONS = [
  { title: 'Trending Now',     icon: TrendingUpIcon, color: '#f97316', key: 'trending' },
  { title: 'Top Rated',        icon: StarFillIcon,   color: '#facc15', key: 'topRated' },
  { title: 'Action',           icon: SwordIcon,      color: '#ef4444', key: 'action' },
  { title: 'Comedy',           icon: SmileIcon,      color: '#facc15', key: 'comedy' },
  { title: 'Science Fiction',  icon: RocketIcon,     color: '#60a5fa', key: 'scifi' },
  { title: 'Animation',        icon: PaletteIcon,    color: '#a78bfa', key: 'animation' },
];

export default function Home() {
  const { user } = useAuth();
  const [data, setData] = useState({ trending: [], topRated: [], action: [], comedy: [], scifi: [], animation: [] });
  const [errors, setErrors] = useState({});
  const [personalized, setPersonalized] = useState([]);
  const [moodMovies, setMoodMovies] = useState([]);
  const [selectedMood, setSelectedMood] = useState(null);
  const [hero, setHero] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch all public movie data once on mount — no user dependency so auth re-renders don't cancel requests
  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getTrending(), getTopRated(),
      getByGenre(28), getByGenre(35), getByGenre(878), getByGenre(16),
    ]).then(([t, r, a, c, s, an]) => {
      if (cancelled) return;
      const trending = t.data || [];
      setData({
        trending,
        topRated: r.data || [],
        action: a.data || [],
        comedy: c.data || [],
        scifi: s.data || [],
        animation: an.data || [],
      });
      setErrors({
        trending: t.error || null,
        topRated: r.error || null,
        action: a.error || null,
        comedy: c.error || null,
        scifi: s.error || null,
        animation: an.error || null,
      });
      if (trending.length > 0) {
        const heroIndex = Math.floor(Math.random() * Math.min(5, trending.length));
        setHero(trending[heroIndex]);
      }
      setLoading(false);
    }).catch(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch personalized recommendations separately — only when user is available
  useEffect(() => {
    if (user) getPersonalized().then((res) => setPersonalized(res.data || []));
  }, [user]);

  const handleMood = async (mood) => {
    setSelectedMood(mood);
    const res = await getMoodMovies(mood.value);
    setMoodMovies(res.data || []);
  };

  const handleSurprise = async () => {
    try {
      const res = await surpriseMe();
      if (res.data?.id) navigate(`/movie/${res.data.id}`);
    } catch { toast.error('Try again!'); }
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f]">

      {/* Hero */}
      {hero && (
        <div className="relative h-[90vh] overflow-hidden">
          <img src={getBackdropUrl(hero.backdrop_path) || getPosterUrl(hero.poster_path)}
            alt={hero.title} className="w-full h-full object-cover"
            onError={(e) => {
              if (hero.poster_path) e.target.src = getPosterUrl(hero.poster_path);
            }}
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(77deg,rgba(0,0,0,0.92) 0%,rgba(0,0,0,0.4) 60%,transparent 100%)' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(0deg,#0f0f0f 0%,transparent 30%)' }} />

          <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}
            className="absolute bottom-36 left-12 max-w-xl">

            {/* Trending badge - icon instead of emoji */}
            <div className="flex items-center gap-2 mb-4 px-3 py-1.5 rounded-full w-fit"
              style={{ background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.3)' }}>
              <TrendingUpIcon size={13} className="text-orange-400" />
              <span className="text-orange-400 text-xs font-bold tracking-wider uppercase">Trending</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-black text-white mb-4 leading-tight">{hero.title}</h1>
            <p className="text-gray-300 text-sm mb-6 line-clamp-3 leading-relaxed max-w-lg">{hero.overview}</p>

            <div className="flex gap-3">
              <Link to={`/movie/${hero.id}`}
                className="flex items-center gap-2 bg-white text-black px-8 py-3 rounded-xl font-bold text-sm hover:bg-gray-100 transition active:scale-95">
                <PlayIcon size={16} className="text-black" /> Watch Now
              </Link>
              <button onClick={handleSurprise}
                className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-sm transition active:scale-95"
                style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff' }}>
                <ShuffleIcon size={16} className="text-white" /> Surprise Me
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <div className="px-6 md:px-10 -mt-20 relative z-10 pb-20 max-w-screen-xl mx-auto">

        {/* Mood Selector */}
        <div className="mb-10 rounded-2xl p-5"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)' }}>
          <div className="flex items-center gap-2 mb-4">
            <SparklesIcon size={16} className="text-purple-400" />
            <h2 className="text-white font-bold text-base">What's Your Mood?</h2>
          </div>
          <div className="flex gap-2 flex-wrap">
            {MOODS.map((m) => {
              const Icon = m.icon;
              const active = selectedMood?.value === m.value;
              return (
                <button key={m.value} onClick={() => handleMood(m)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 active:scale-95"
                  style={{
                    background: active ? `${m.color}22` : 'rgba(255,255,255,0.06)',
                    border: `1px solid ${active ? m.color + '55' : 'rgba(255,255,255,0.08)'}`,
                    color: active ? m.color : '#9ca3af',
                    boxShadow: active ? `0 0 12px ${m.color}22` : 'none',
                  }}>
                  <Icon size={15} />
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mood Movies */}
        {moodMovies.length > 0 && selectedMood && (
          <MovieRow title={`${selectedMood.label} Movies`} movies={moodMovies} />
        )}

        {/* Personalized */}
        {user && personalized.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <SparklesIcon size={16} className="text-purple-400" />
              <h2 className="text-white font-bold text-lg">Recommended for {user.username}</h2>
            </div>
            <MovieRow title="" movies={personalized} />
          </div>
        )}

        {/* All Sections */}
        {SECTIONS.map(({ title, icon: Icon, color, key }) => (
          <div key={key}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                  <Icon size={14} style={{ color }} />
                </div>
                <h2 className="text-white font-bold text-lg">{title}</h2>
              </div>
              <Link to="/movies" className="flex items-center gap-1 text-xs font-medium transition hover:text-white"
                style={{ color: '#6b7280' }}>
                See All <ChevronRightIcon size={14} />
              </Link>
            </div>
            <MovieRow title="" movies={data[key]} loading={loading} error={errors[key]} />
          </div>
        ))}

        {/* Browse CTA */}
        <div className="mt-4 rounded-2xl p-8 flex items-center justify-between"
          style={{ background: 'linear-gradient(135deg, rgba(229,9,20,0.12) 0%, rgba(255,255,255,0.03) 100%)', border: '1px solid rgba(229,9,20,0.2)' }}>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <GridIcon size={16} className="text-netflix-red" />
              <h3 className="text-white font-black text-xl">Browse All Genres</h3>
            </div>
            <p className="text-gray-500 text-sm">Action, Horror, Romance, Sci-Fi and more</p>
          </div>
          <Link to="/movies"
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white transition hover:opacity-90 active:scale-95"
            style={{ background: 'linear-gradient(135deg,#E50914,#b20710)', boxShadow: '0 0 20px rgba(229,9,20,0.3)' }}>
            Explore <ChevronRightIcon size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
