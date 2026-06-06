import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getHistory, getWatchlist, getPersonalized, surpriseMe } from '../api';
import { getPosterUrl } from '../utils';
import {
  HistoryIcon, HeartIcon, StarFillIcon, TrendingUpIcon,
  BrainIcon, SparklesIcon, GridIcon, FilmIcon,
  ShuffleIcon, SmileIcon, FrownIcon, ZapIcon,
  AlertTriangleIcon, SwordIcon, UserIcon, BookmarkIcon
} from '../components/icons';
import toast from 'react-hot-toast';

const MOODS = [
  { label: 'Happy',    value: 'happy',    icon: SmileIcon,         color: '#facc15' },
  { label: 'Sad',      value: 'sad',      icon: FrownIcon,         color: '#60a5fa' },
  { label: 'Excited',  value: 'excited',  icon: ZapIcon,           color: '#f97316' },
  { label: 'Scared',   value: 'scared',   icon: AlertTriangleIcon, color: '#a78bfa' },
  { label: 'Thriller', value: 'thriller', icon: SwordIcon,         color: '#94a3b8' },
];

function StatCard({ icon: Icon, value, label, from, to, glow }) {
  return (
    <motion.div whileHover={{ scale: 1.03 }} transition={{ duration: 0.2 }}
      className="rounded-2xl p-5 cursor-default"
      style={{ background: `linear-gradient(135deg,${from},${to})`, boxShadow: `0 0 25px ${glow}` }}>
      <Icon size={22} className="text-white/80 mb-3" />
      <h3 className="text-white text-2xl font-black mb-0.5">{value}</h3>
      <p className="text-white/70 text-xs font-medium">{label}</p>
    </motion.div>
  );
}

function MoviePoster({ movie }) {
  return (
    <Link to={`/movie/${movie.id}`}>
      <motion.div whileHover={{ scale: 1.05, y: -4 }} transition={{ duration: 0.2 }}
        className="relative rounded-xl overflow-hidden group cursor-pointer"
        style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
        <img src={getPosterUrl(movie.poster_path)} alt={movie.title}
          className="w-full h-40 object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-2">
          <p className="text-white text-xs font-semibold line-clamp-2">{movie.title}</p>
        </div>
      </motion.div>
    </Link>
  );
}

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ watched: 0, watchlist: 0, avgRating: 0, topGenre: 'N/A' });
  const [history, setHistory] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [selectedMood, setSelectedMood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!user) return;
    Promise.allSettled([getHistory(), getWatchlist(), getPersonalized()]).then(([h, w, p]) => {
      const hist = h.status === 'fulfilled' ? (h.value.data || []) : [];
      const wl   = w.status === 'fulfilled' ? (w.value.data || []) : [];
      const rec  = p.status === 'fulfilled' ? (p.value.data || []) : [];
      const avgRating = hist.length ? (hist.reduce((a, i) => a + (i.rating || 0), 0) / hist.length).toFixed(1) : '0.0';
      setStats({ watched: hist.length, watchlist: wl.length, avgRating, topGenre: 'Action' });
      setHistory(hist.slice(0, 6));
      setWatchlist(wl.slice(0, 6));
      setRecommended(rec.slice(0, 6));
      setLoading(false);
    });
  }, [user]);

  const handleSurprise = async () => {
    try {
      const res = await surpriseMe();
      if (res.data?.id) navigate(`/movie/${res.data.id}`);
    } catch { toast.error('Try again!'); }
  };

  if (!user) return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
      <div className="text-center">
        <p className="text-white text-xl font-bold mb-4">Login to see your dashboard</p>
        <Link to="/login" className="bg-netflix-red px-6 py-3 rounded-xl font-bold text-white">Sign In</Link>
      </div>
    </div>
  );

  const TABS = [
    { id: 'overview',    label: 'Overview',    icon: GridIcon },
    { id: 'watchlist',   label: 'Watchlist',   icon: BookmarkIcon },
    { id: 'analytics',   label: 'Analytics',   icon: TrendingUpIcon },
    { id: 'profile',     label: 'Profile',     icon: UserIcon },
  ];

  const STAT_CARDS = [
    { icon: HistoryIcon,    value: stats.watched,    label: 'Movies Watched', from: '#E50914', to: '#b20710', glow: 'rgba(229,9,20,0.3)' },
    { icon: BookmarkIcon,   value: stats.watchlist,  label: 'In Watchlist',   from: '#2563eb', to: '#1d4ed8', glow: 'rgba(59,130,246,0.3)' },
    { icon: StarFillIcon,   value: stats.avgRating,  label: 'Avg Rating',     from: '#16a34a', to: '#15803d', glow: 'rgba(34,197,94,0.3)' },
    { icon: FilmIcon,       value: stats.topGenre,   label: 'Top Genre',      from: '#7c3aed', to: '#6d28d9', glow: 'rgba(168,85,247,0.3)' },
  ];

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex">

      {/* Sidebar */}
      <div className="hidden md:flex flex-col w-56 flex-shrink-0 pt-20 px-4 pb-8"
        style={{ background: 'rgba(255,255,255,0.02)', borderRight: '1px solid rgba(255,255,255,0.06)' }}>

        {/* User Info */}
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white"
            style={{ background: 'linear-gradient(135deg,#E50914,#b20710)', boxShadow: '0 0 15px rgba(229,9,20,0.3)' }}>
            {user.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="text-white font-semibold text-sm">{user.username}</p>
            <p className="text-gray-500 text-xs">Member</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left"
              style={{
                background: activeTab === id ? 'rgba(229,9,20,0.15)' : 'transparent',
                border: `1px solid ${activeTab === id ? 'rgba(229,9,20,0.25)' : 'transparent'}`,
                color: activeTab === id ? '#E50914' : '#6b7280',
              }}>
              <Icon size={15} />
              {label}
            </button>
          ))}
        </nav>

        {/* Surprise Me */}
        <div className="mt-auto">
          <button onClick={handleSurprise}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition hover:opacity-90"
            style={{ background: 'linear-gradient(135deg,#E50914,#b20710)', color: '#fff' }}>
            <ShuffleIcon size={15} /> Surprise Me
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 pt-20 px-6 pb-16 overflow-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black text-white">
              Welcome back, <span className="text-netflix-red">{user.username}</span>
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">Your personalized movie hub</p>
          </div>
          {/* Mobile Tabs */}
          <div className="flex md:hidden gap-2">
            {TABS.map(({ id, icon: Icon }) => (
              <button key={id} onClick={() => setActiveTab(id)}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition"
                style={{
                  background: activeTab === id ? 'rgba(229,9,20,0.2)' : 'rgba(255,255,255,0.06)',
                  color: activeTab === id ? '#E50914' : '#6b7280',
                }}>
                <Icon size={15} />
              </button>
            ))}
          </div>
        </div>

        {/* ── OVERVIEW TAB ── */}
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {STAT_CARDS.map((c) => <StatCard key={c.label} {...c} />)}
            </div>

            {/* Mood Selector */}
            <div className="rounded-2xl p-5 mb-8"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div className="flex items-center gap-2 mb-4">
                <SparklesIcon size={16} className="text-purple-400" />
                <h2 className="text-white font-bold">What's Your Mood?</h2>
              </div>
              <div className="flex gap-2 flex-wrap">
                {MOODS.map(({ label, value, icon: Icon, color }) => {
                  const active = selectedMood === value;
                  return (
                    <button key={value} onClick={() => setSelectedMood(active ? null : value)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all"
                      style={{
                        background: active ? `${color}22` : 'rgba(255,255,255,0.06)',
                        border: `1px solid ${active ? color + '55' : 'rgba(255,255,255,0.08)'}`,
                        color: active ? color : '#9ca3af',
                      }}>
                      <Icon size={14} /> {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recommended */}
            {recommended.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <BrainIcon size={16} className="text-purple-400" />
                  <h2 className="text-white font-bold">Recommended for You</h2>
                </div>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                  {recommended.map((m) => <MoviePoster key={m.id} movie={m} />)}
                </div>
              </div>
            )}

            {/* AI Insights */}
            <div className="rounded-2xl p-5"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div className="flex items-center gap-2 mb-4">
                <BrainIcon size={16} className="text-netflix-red" />
                <h2 className="text-white font-bold">AI Insights</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { icon: FilmIcon,       color: 'rgba(229,9,20,0.2)',   border: 'rgba(229,9,20,0.3)',   ic: 'text-netflix-red', title: 'Movie Personality', desc: 'You are an Action & Thriller lover' },
                  { icon: HistoryIcon,    color: 'rgba(59,130,246,0.2)', border: 'rgba(59,130,246,0.3)', ic: 'text-blue-400',    title: 'Watch Pattern',     desc: 'You watch most on weekends 8-11 PM' },
                  { icon: TrendingUpIcon, color: 'rgba(34,197,94,0.2)',  border: 'rgba(34,197,94,0.3)',  ic: 'text-green-400',   title: 'AI Accuracy',       desc: '87% match rate on recommendations' },
                ].map(({ icon: Icon, color, border, ic, title, desc }) => (
                  <div key={title} className="flex items-start gap-3 p-4 rounded-xl"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: color, border: `1px solid ${border}` }}>
                      <Icon size={16} className={ic} />
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">{title}</p>
                      <p className="text-gray-500 text-xs mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── WATCHLIST TAB ── */}
        {activeTab === 'watchlist' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-2 mb-6">
              <BookmarkIcon size={18} className="text-netflix-red" />
              <h2 className="text-white font-bold text-xl">My Watchlist</h2>
              <span className="text-gray-500 text-sm ml-1">({stats.watchlist} saved)</span>
            </div>
            {watchlist.length === 0 ? (
              <div className="text-center py-20">
                <FilmIcon size={40} className="text-gray-700 mx-auto mb-4" />
                <p className="text-gray-500">No movies saved yet</p>
                <Link to="/" className="mt-4 inline-block bg-netflix-red px-6 py-2 rounded-xl text-white text-sm font-bold">Browse Movies</Link>
              </div>
            ) : (
              <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                {watchlist.map((item) => (
                  <div key={item.movie_id} className="rounded-xl overflow-hidden"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div className="h-32 bg-zinc-800 flex items-center justify-center">
                      <FilmIcon size={24} className="text-gray-600" />
                    </div>
                    <p className="text-gray-400 text-xs p-2 truncate">Movie #{item.movie_id}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* ── ANALYTICS TAB ── */}
        {activeTab === 'analytics' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-2 mb-6">
              <TrendingUpIcon size={18} className="text-netflix-red" />
              <h2 className="text-white font-bold text-xl">Taste Analytics</h2>
            </div>

            {/* Genre Bar Chart */}
            <div className="rounded-2xl p-6 mb-6"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <h3 className="text-white font-bold mb-5">Genre Preferences</h3>
              {[
                { name: 'Action',    pct: 45, color: '#E50914' },
                { name: 'Thriller',  pct: 30, color: '#7c3aed' },
                { name: 'Comedy',    pct: 15, color: '#facc15' },
                { name: 'Drama',     pct: 10, color: '#60a5fa' },
              ].map(({ name, pct, color }) => (
                <div key={name} className="mb-4">
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-300 font-medium">{name}</span>
                    <span className="font-bold" style={{ color }}>{pct}%</span>
                  </div>
                  <div className="w-full rounded-full h-2" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: 0.1 }}
                      className="h-2 rounded-full" style={{ background: color }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Rating Distribution */}
            <div className="rounded-2xl p-6"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <h3 className="text-white font-bold mb-5">Rating Behavior</h3>
              <div className="flex items-end gap-3 h-32">
                {[
                  { label: '1-2', height: 10, color: '#ef4444' },
                  { label: '3-4', height: 20, color: '#f97316' },
                  { label: '5-6', height: 45, color: '#facc15' },
                  { label: '7-8', height: 80, color: '#22c55e' },
                  { label: '9-10',height: 60, color: '#E50914' },
                ].map(({ label, height, color }) => (
                  <div key={label} className="flex-1 flex flex-col items-center gap-1">
                    <motion.div initial={{ height: 0 }} animate={{ height: `${height}%` }}
                      transition={{ duration: 0.6 }}
                      className="w-full rounded-t-lg" style={{ background: color, minHeight: 4 }} />
                    <span className="text-gray-500 text-xs">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── PROFILE TAB ── */}
        {activeTab === 'profile' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-2 mb-6">
              <UserIcon size={18} className="text-netflix-red" />
              <h2 className="text-white font-bold text-xl">Profile Settings</h2>
            </div>
            <div className="max-w-lg">
              <div className="rounded-2xl p-6 mb-4"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-white text-2xl"
                    style={{ background: 'linear-gradient(135deg,#E50914,#b20710)' }}>
                    {user.username?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-white font-bold text-lg">{user.username}</p>
                    <p className="text-gray-500 text-sm">{user.email}</p>
                  </div>
                </div>
                <Link to="/profile"
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white transition hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg,#E50914,#b20710)' }}>
                  Edit Profile
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
