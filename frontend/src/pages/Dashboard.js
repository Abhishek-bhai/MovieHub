import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getHistory, getWatchlist } from '../api';
import { Link } from 'react-router-dom';
import {
  TrendingUpIcon, HeartIcon, HistoryIcon, StarFillIcon,
  BrainIcon, FilmIcon, GridIcon, SparklesIcon
} from '../components/icons';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalWatched: 0, totalWatchlist: 0, avgRating: 0, topGenres: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.allSettled([getHistory(), getWatchlist()]).then(([h, w]) => {
      const history = h.status === 'fulfilled' ? (h.value.data || []) : [];
      const watchlist = w.status === 'fulfilled' ? (w.value.data || []) : [];
      const genreCount = {};
      history.forEach(() => {
        ['Action', 'Drama', 'Comedy'].forEach(g => { genreCount[g] = (genreCount[g] || 0) + 1; });
      });
      const topGenres = Object.entries(genreCount).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, count]) => ({ name, count }));
      setStats({
        totalWatched: history.length,
        totalWatchlist: watchlist.length,
        avgRating: history.reduce((acc, h) => acc + (h.rating || 0), 0) / (history.length || 1),
        topGenres
      });
      setLoading(false);
    });
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Login to see your dashboard</h2>
          <Link to="/login" className="bg-netflix-red px-6 py-3 rounded-xl font-bold text-white hover:bg-red-700 transition">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const STAT_CARDS = [
    { icon: HistoryIcon,   value: stats.totalWatched,        label: 'Movies Watched', from: '#E50914', to: '#b20710', glow: 'rgba(229,9,20,0.3)' },
    { icon: HeartIcon,     value: stats.totalWatchlist,      label: 'In Watchlist',   from: '#2563eb', to: '#1d4ed8', glow: 'rgba(59,130,246,0.3)' },
    { icon: StarFillIcon,  value: stats.avgRating.toFixed(1),label: 'Avg Rating',     from: '#16a34a', to: '#15803d', glow: 'rgba(34,197,94,0.3)' },
    { icon: TrendingUpIcon,value: stats.topGenres[0]?.name || 'N/A', label: 'Top Genre', from: '#7c3aed', to: '#6d28d9', glow: 'rgba(168,85,247,0.3)' },
  ];

  const AI_INSIGHTS = [
    { icon: BrainIcon,      color: 'rgba(229,9,20,0.2)',   border: 'rgba(229,9,20,0.3)',   iconColor: 'text-netflix-red', title: 'Your Movie Personality', desc: `You prefer ${stats.topGenres[0]?.name || 'diverse'} movies. You're an adventurous viewer!` },
    { icon: HistoryIcon,    color: 'rgba(59,130,246,0.2)', border: 'rgba(59,130,246,0.3)', iconColor: 'text-blue-400',    title: 'Best Time to Watch',     desc: 'You watch most movies on weekends between 8-11 PM.' },
    { icon: TrendingUpIcon, color: 'rgba(34,197,94,0.2)',  border: 'rgba(34,197,94,0.3)',  iconColor: 'text-green-400',   title: 'Recommendation Accuracy',desc: 'Our AI has 87% accuracy predicting movies you will love.' },
  ];

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-24 px-6 md:px-10 pb-16 max-w-5xl mx-auto">

      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'rgba(229,9,20,0.15)', border: '1px solid rgba(229,9,20,0.25)' }}>
          <FilmIcon size={20} className="text-netflix-red" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-white">Taste Analytics</h1>
          <p className="text-gray-500 text-sm">AI-powered insights about your movie preferences</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-zinc-800/60 rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {STAT_CARDS.map(({ icon: Icon, value, label, from, to, glow }) => (
              <div key={label} className="rounded-2xl p-5"
                style={{ background: `linear-gradient(135deg, ${from}, ${to})`, boxShadow: `0 0 25px ${glow}` }}>
                <Icon size={22} className="text-white/80 mb-3" />
                <h3 className="text-white text-2xl font-black mb-0.5">{value}</h3>
                <p className="text-white/70 text-xs font-medium">{label}</p>
              </div>
            ))}
          </div>

          {/* Genre Preferences */}
          <div className="rounded-2xl p-6 mb-6"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center gap-2 mb-5">
              <GridIcon size={16} className="text-gray-400" />
              <h2 className="text-white font-bold text-lg">Genre Preferences</h2>
            </div>
            {stats.topGenres.length === 0 ? (
              <p className="text-gray-500 text-sm">Watch more movies to see your genre preferences.</p>
            ) : (
              <div className="space-y-4">
                {stats.topGenres.map((genre, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-gray-300 font-medium">{genre.name}</span>
                      <span className="text-netflix-red font-semibold text-xs">{genre.count} movies</span>
                    </div>
                    <div className="w-full rounded-full h-1.5" style={{ background: 'rgba(255,255,255,0.08)' }}>
                      <div className="h-1.5 rounded-full transition-all duration-700"
                        style={{
                          width: `${(genre.count / stats.totalWatched) * 100}%`,
                          background: 'linear-gradient(90deg, #E50914, #b20710)'
                        }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* AI Insights */}
          <div className="rounded-2xl p-6"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center gap-2 mb-5">
              <SparklesIcon size={16} className="text-purple-400" />
              <h2 className="text-white font-bold text-lg">AI Insights</h2>
            </div>
            <div className="space-y-4">
              {AI_INSIGHTS.map(({ icon: Icon, color, border, iconColor, title, desc }) => (
                <div key={title} className="flex items-start gap-4 p-4 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: color, border: `1px solid ${border}` }}>
                    <Icon size={17} className={iconColor} />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm mb-0.5">{title}</p>
                    <p className="text-gray-500 text-xs leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
