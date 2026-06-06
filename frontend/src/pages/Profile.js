import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  updateProfile, getWatchStats, getHistory, getWatchlist,
  getLoginHistory, changePassword, deleteAccount, uploadAvatar, uploadCoverBanner, getProfile
} from '../api';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserIcon, FilmIcon, StarIcon, HistoryIcon, BookmarkIcon,
  HeartIcon, SparklesIcon, BrainIcon, LogoutIcon, ClapperIcon,
  MoodHappyIcon, TrendingIcon, DashboardIcon, SearchIcon,
  SettingsIcon, BarChartIcon, TrashIcon, EditIcon, PlusIcon,
  EyeIcon, BanIcon, ShieldIcon, BellIcon, UsersIcon, GridIcon,
  ChevronRightIcon, ZapIcon, SwordIcon, RocketIcon, PaletteIcon,
  SmileIcon, FrownIcon, AlertTriangleIcon, CompassIcon, StarFillIcon,
  PlayIcon, ShuffleIcon, FilterIcon, SimilarIcon, TrendingUpIcon
} from '../components/icons';
import MovieCard from '../components/MovieCard';
import { getBackdropUrl, getPosterUrl, getAvatarUrl, getCoverBannerUrl } from '../utils';
import toast from 'react-hot-toast';

const GENRES = ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Thriller', 'Sci-Fi', 'Animation', 'Adventure', 'Documentary'];
const LANGUAGES = ['English', 'Hindi', 'Korean', 'Spanish', 'French', 'German', 'Japanese', 'Chinese'];
const OTT_PLATFORMS = ['Netflix', 'Prime Video', 'Disney+ Hotstar', 'Hulu', 'Apple TV+', 'HBO Max', 'YouTube Premium'];

const ACHIEVEMENTS = [
  { id: 'explorer', name: 'Movie Explorer', desc: 'Watched 10+ movies', icon: CompassIcon, color: '#60a5fa', unlocked: false },
  { id: 'binger', name: 'Weekend Binger', desc: '50+ movies watched', icon: FilmIcon, color: '#f97316', unlocked: false },
  { id: 'critic', name: 'Top Reviewer', desc: 'Rated 20+ movies', icon: StarFillIcon, color: '#facc15', unlocked: false },
  { id: 'thriller', name: 'Thriller Master', desc: 'Thriller enthusiast', icon: SwordIcon, color: '#94a3b8', unlocked: false },
  { id: 'action', name: 'Action Lover', desc: 'Action movie fan', icon: ZapIcon, color: '#ef4444', unlocked: false },
  { id: 'romantic', name: 'Romantic Soul', desc: 'Romance lover', icon: HeartIcon, color: '#f472b6', unlocked: false },
];

export default function Profile() {
  const { user, loginUser } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCoverBanner, setUploadingCoverBanner] = useState(false);
  const [stats, setStats] = useState({});
  const [history, setHistory] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [loginHistory, setLoginHistory] = useState([]);
  const [heroBackdrop, setHeroBackdrop] = useState(null);
  const [theme, setTheme] = useState(user?.theme_preference || 'dark');

  const [form, setForm] = useState({
    username: user?.username || '',
    bio: user?.bio || '',
    favorite_genres: user?.favorite_genres || [],
    favorite_actors: user?.favorite_actors || [],
    favorite_directors: user?.favorite_directors || [],
    preferred_language: user?.preferred_language || 'English',
    ott_subscriptions: user?.ott_subscriptions || [],
    notification_preferences: user?.notification_preferences || {},
    privacy_settings: user?.privacy_settings || {},
    theme_preference: user?.theme_preference || 'dark'
  });

  useEffect(() => {
    if (!user) return;
    const loadData = async () => {
      try {
        const results = await Promise.allSettled([
          getWatchStats(),
          getHistory(),
          getWatchlist(),
          getLoginHistory()
        ]);
        if (results[0].status === 'fulfilled') setStats(results[0].value.data || {});
        if (results[1].status === 'fulfilled') setHistory(results[1].value.data || []);
        if (results[2].status === 'fulfilled') setWatchlist(results[2].value.data || []);
        if (results[3].status === 'fulfilled') setLoginHistory(results[3].value.data || []);

        // Get a random backdrop for hero section
        if (results[1].status === 'fulfilled' && results[1].value.data?.length > 0) {
          const randomMovie = results[1].value.data[Math.floor(Math.random() * Math.min(results[1].value.data.length, 5))];
          // In a real app, you'd fetch movie details here
          setHeroBackdrop('/placeholder-backdrop.jpg'); // Placeholder
        }
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
    loadData();
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <Link to="/login" className="bg-netflix-red px-6 py-3 rounded-xl font-bold text-white">Sign In</Link>
      </div>
    );
  }

  const toggleGenre = (g) => {
    setForm((prev) => ({
      ...prev,
      favorite_genres: prev.favorite_genres.includes(g)
        ? prev.favorite_genres.filter((x) => x !== g)
        : [...prev.favorite_genres, g],
    }));
  };

  const toggleOTT = (platform) => {
    setForm((prev) => ({
      ...prev,
      ott_subscriptions: prev.ott_subscriptions.includes(platform)
        ? prev.ott_subscriptions.filter((x) => x !== platform)
        : [...prev.ott_subscriptions, platform],
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await updateProfile(form);
      loginUser(localStorage.getItem('token'), res.data);
      toast.success('Profile updated!');
    } catch {
      toast.error('Update failed');
    }
    setLoading(false);
  };

  const handlePasswordChange = async () => {
    const old = prompt('Enter current password:');
    const newPass = prompt('Enter new password:');
    if (old && newPass) {
      try {
        await changePassword({ old_password: old, new_password: newPass });
        toast.success('Password updated!');
      } catch {
        toast.error('Password change failed');
      }
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      try {
        await deleteAccount();
        localStorage.removeItem('token');
        navigate('/');
        toast.success('Account deleted');
      } catch {
        toast.error('Delete failed');
      }
    }
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) { toast.error('JPEG, PNG, GIF ya WebP select karo'); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error('File 5MB se chhoti honi chahiye'); return; }
    setUploadingAvatar(true);
    try {
      await uploadAvatar(file);
      const res = await getProfile();
      loginUser(localStorage.getItem('token'), res.data);
      toast.success('Avatar upload ho gaya!');
    } catch (error) {
      toast.error('Avatar upload fail hua');
    }
    setUploadingAvatar(false);
    event.target.value = '';
  };

  const handleCoverBannerUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) { toast.error('JPEG, PNG, GIF ya WebP select karo'); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error('File 10MB se chhoti honi chahiye'); return; }
    setUploadingCoverBanner(true);
    try {
      await uploadCoverBanner(file);
      const res = await getProfile();
      loginUser(localStorage.getItem('token'), res.data);
      toast.success('Banner upload ho gaya!');
    } catch (error) {
      toast.error('Banner upload fail hua');
    }
    setUploadingCoverBanner(false);
    event.target.value = '';
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    setForm(prev => ({ ...prev, theme_preference: newTheme }));
    document.documentElement.classList.toggle('light-mode', newTheme === 'light');
  };

  const moviePersonality = () => {
    if (stats.total_movies_watched > 50) return 'Weekend Binger';
    if (stats.favorite_genre === 'Thriller') return 'Thriller Expert';
    if (stats.favorite_genre === 'Action') return 'Action Lover';
    return 'Movie Explorer';
  };

  const getUnlockedAchievements = () => {
    return ACHIEVEMENTS.map(achievement => ({
      ...achievement,
      unlocked: (() => {
        switch (achievement.id) {
          case 'explorer': return (stats.total_movies_watched || 0) >= 10;
          case 'binger': return (stats.total_movies_watched || 0) >= 50;
          case 'critic': return (stats.total_ratings || 0) >= 20;
          case 'thriller': return stats.favorite_genre === 'Thriller';
          case 'action': return stats.favorite_genre === 'Action';
          case 'romantic': return stats.favorite_genre === 'Romance';
          default: return false;
        }
      })()
    }));
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-8">
            {/* AI Profile Summary */}
            <div className="relative overflow-hidden rounded-3xl p-8 ai-card-glow" style={{background:'linear-gradient(135deg,#0d0b14,#130f1e,#0e0c16)',border:'1px solid rgba(229,9,20,0.18)'}}>
              <div className="absolute inset-0 bg-gradient-to-br from-netflix-red/10 via-purple-600/10 to-transparent opacity-60"></div>
              <div className="absolute top-0 right-0 w-36 h-36 bg-purple-500/10 rounded-full -translate-y-16 translate-x-16 blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-28 h-28 bg-netflix-red/10 rounded-full translate-y-12 -translate-x-12 blur-3xl"></div>
              <div className="relative">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-netflix-red to-purple-600 flex items-center justify-center shadow-lg">
                    <BrainIcon size={22} className="text-white" />
                  </div>
                  <h3 className="text-white font-bold text-2xl">AI Profile Summary</h3>
                </div>
                <p className="text-gray-200 text-lg leading-relaxed mb-4">
                  You are a <span className="text-netflix-red font-bold text-xl">{moviePersonality()}</span>.
                  You prefer fast-paced thrillers and weekend binge sessions.
                  Your taste in movies shows you enjoy action-packed stories with strong character development.
                  Based on your {stats.total_movies_watched || 0} watched movies and {stats.average_rating?.toFixed(1) || 0} average rating.
                </p>
                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <TrendingUpIcon size={14} />
                    {stats.favorite_genre || 'Action'} enthusiast
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <PlayIcon size={14} />
                    {stats.total_hours_watched || 0}h total watch time
                  </span>
                </div>
              </div>
            </div>

            {/* Achievement Badges */}
            <div className="rounded-3xl p-8 premium-card" style={{borderColor:'rgba(229,9,20,0.18)',boxShadow:'0 0 40px rgba(229,9,20,0.07),0 24px 64px rgba(0,0,0,0.7)'}}>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-netflix-red to-purple-600 flex items-center justify-center shadow-lg shadow-netflix-red/20">
                  <StarFillIcon size={22} className="text-white" />
                </div>
                <h3 className="text-white font-bold text-2xl">Achievement Badges</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {getUnlockedAchievements().map(achievement => {
                  const Icon = achievement.icon;
                  return (
                    <div key={achievement.id} className={`relative p-6 rounded-2xl border backdrop-blur-sm transition-all duration-300 group hover:scale-105 ${
                      achievement.unlocked
                        ? 'border-netflix-red/25'
                        : 'border-white/8 text-gray-400'
                    }`} style={achievement.unlocked
                      ? {background:'linear-gradient(135deg,#1a0a10,#220d1c,#130810)',boxShadow:'0 12px 40px rgba(229,9,20,0.2),inset 0 1px 0 rgba(255,255,255,0.05)'}
                      : {background:'linear-gradient(135deg,#0e0d13,#111019)'}}>
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 mx-auto ${
                        achievement.unlocked ? 'bg-gradient-to-r from-netflix-red to-purple-600 shadow-lg shadow-netflix-red/25' : 'bg-[#1c1c22]'
                      }`}>
                        <Icon size={26} className="text-white" />
                      </div>
                      <h4 className="text-white font-bold text-lg mb-2 text-center">{achievement.name}</h4>
                      <p className="text-gray-400 text-sm text-center leading-relaxed">{achievement.desc}</p>
                      {achievement.unlocked && (
                        <div className="absolute -top-3 -right-3 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white/50">
                          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                      {achievement.unlocked && (
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-yellow-400/10 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mini Analytics Dashboard */}
            <div className="rounded-3xl bg-gradient-to-br from-[#09090b] via-[#12111a] to-[#111014]/95 p-8 border border-white/10 backdrop-blur-xl shadow-[0_30px_80px_-38px_rgba(0,0,0,0.75)]">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-netflix-red to-purple-600 flex items-center justify-center shadow-lg shadow-netflix-red/20">
                  <BarChartIcon size={22} className="text-white" />
                </div>
                <h3 className="text-white font-bold text-2xl">Analytics Dashboard</h3>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="text-center p-6 rounded-3xl bg-[#100f14]/90 border border-netflix-red/20 backdrop-blur-sm shadow-[0_18px_45px_-25px_rgba(229,9,20,0.35)] hover:shadow-[0_20px_50px_-15px_rgba(229,9,20,0.35)] transition-shadow duration-300">
                  <FilmIcon size={36} className="text-netflix-red mx-auto mb-4" />
                  <div className="text-4xl font-black text-white mb-2">{stats.total_movies_watched || 0}</div>
                  <div className="text-gray-400 text-sm font-medium">Movies Watched</div>
                </div>
                <div className="text-center p-6 rounded-3xl bg-[#100f14]/90 border border-white/10 backdrop-blur-sm shadow-[0_18px_45px_-25px_rgba(132,91,255,0.28)] hover:shadow-[0_20px_50px_-15px_rgba(132,91,255,0.35)] transition-shadow duration-300">
                  <StarFillIcon size={36} className="text-purple-400 mx-auto mb-4" />
                  <div className="text-4xl font-black text-white mb-2">{stats.average_rating?.toFixed(1) || 0}</div>
                  <div className="text-gray-400 text-sm font-medium">Avg Rating</div>
                </div>
                <div className="text-center p-6 rounded-3xl bg-[#100f14]/90 border border-white/10 backdrop-blur-sm shadow-[0_18px_45px_-25px_rgba(229,9,20,0.18)] hover:shadow-[0_20px_50px_-15px_rgba(229,9,20,0.28)] transition-shadow duration-300">
                  <TrendingUpIcon size={36} className="text-netflix-red mx-auto mb-4" />
                  <div className="text-4xl font-black text-white mb-2">{stats.total_hours_watched || 0}h</div>
                  <div className="text-gray-400 text-sm font-medium">Hours Watched</div>
                </div>
                <div className="text-center p-6 rounded-3xl bg-[#100f14]/90 border border-white/10 backdrop-blur-sm shadow-[0_18px_45px_-25px_rgba(132,91,255,0.18)] hover:shadow-[0_20px_50px_-15px_rgba(132,91,255,0.28)] transition-shadow duration-300">
                  <HeartIcon size={36} className="text-purple-400 mx-auto mb-4" />
                  <div className="text-4xl font-black text-white mb-2">{stats.favorite_genre || 'N/A'}</div>
                  <div className="text-gray-400 text-sm font-medium">Top Genre</div>
                </div>
              </div>

              {/* Genre Distribution Chart */}
              <div className="bg-[#0c0d11]/80 rounded-3xl p-6 border border-white/10 backdrop-blur-sm shadow-[0_16px_45px_-30px_rgba(0,0,0,0.8)]">
                <h4 className="text-white font-bold mb-6 text-lg">Genre Preferences</h4>
                <div className="space-y-4">
                  {['Action', 'Comedy', 'Drama', 'Thriller', 'Romance'].map((genre, index) => {
                    const percentage = Math.max(20 + index * 15, 35); // Mock data
                    return (
                      <div key={genre} className="flex items-center gap-4">
                        <div className="w-24 text-sm text-gray-300 font-medium">{genre}</div>
                        <div className="flex-1 bg-gray-700 rounded-full h-3 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-netflix-red to-purple-600 h-3 rounded-full transition-all duration-1000 shadow-sm"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <div className="w-16 text-sm text-white font-bold text-right">{percentage}%</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Favorite Actor Showcase */}
            <div className="rounded-3xl bg-gradient-to-br from-[#0b0b0f] via-[#12111a] to-[#0c0c10]/95 p-8 border border-white/10 backdrop-blur-xl shadow-[0_28px_75px_-45px_rgba(0,0,0,0.7)]">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-netflix-red to-purple-600 flex items-center justify-center shadow-lg shadow-netflix-red/20">
                    <UsersIcon size={22} className="text-white" />
                  </div>
                  <h3 className="text-white font-bold text-2xl">Favorite Actors</h3>
                </div>
                <button className="bg-gradient-to-r from-netflix-red to-purple-600 px-4 py-2 rounded-xl text-white font-medium hover:scale-105 transition-all duration-200 shadow-lg flex items-center gap-2">
                  <PlusIcon size={16} />
                  Add More
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {form.favorite_actors.slice(0, 4).map((actor, index) => (
                  <div key={index} className="text-center group">
                    <div className="relative mb-4">
                      <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center group-hover:scale-110 transition-all duration-300 shadow-lg border border-white/10 backdrop-blur-sm">
                        <UserIcon size={36} className="text-gray-400" />
                      </div>
                      <div className="absolute -inset-1 bg-gradient-to-r from-netflix-red/20 to-purple-600/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
                    </div>
                    <p className="text-white text-base font-semibold truncate">{actor}</p>
                    <p className="text-gray-400 text-sm">Actor</p>
                  </div>
                ))}
                {form.favorite_actors.length === 0 && (
                  <div className="col-span-full text-center py-12">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                      <UsersIcon size={40} className="text-gray-600" />
                    </div>
                    <p className="text-gray-400 text-lg mb-2">No favorite actors added yet</p>
                    <p className="text-gray-500 text-sm">Add your favorite actors to see them here</p>
                  </div>
                )}
              </div>
            </div>

            {/* OTT Subscriptions */}
            <div className="rounded-3xl bg-gradient-to-br from-[#0b0b0f] via-[#12111a] to-[#0c0c10]/95 p-8 border border-white/10 backdrop-blur-xl shadow-[0_28px_75px_-45px_rgba(0,0,0,0.7)]">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-netflix-red to-purple-600 flex items-center justify-center shadow-lg shadow-netflix-red/20">
                  <ClapperIcon size={22} className="text-white" />
                </div>
                <h3 className="text-white font-bold text-2xl">OTT Subscriptions</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {OTT_PLATFORMS.map((platform) => {
                  const isSubscribed = form.ott_subscriptions.includes(platform);
                  return (
                    <button
                      key={platform}
                      onClick={() => toggleOTT(platform)}
                      className={`relative p-6 rounded-2xl border-2 transition-all duration-300 group hover:scale-105 ${
                        isSubscribed
                          ? 'bg-gradient-to-br from-netflix-red/20 to-red-600/20 border-netflix-red shadow-xl shadow-netflix-red/20 backdrop-blur-sm'
                          : 'bg-[#12141b]/80 border-white/10 hover:border-[#fa1f27]/20 backdrop-blur-sm text-gray-400 hover:text-white'
                      }`}
                    >
                      <div className="text-center">
                        <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center ${
                          isSubscribed ? 'bg-gradient-to-r from-netflix-red to-purple-600 shadow-lg' : 'bg-gray-700'
                        }`}>
                          <FilmIcon size={28} className="text-white" />
                        </div>
                        <p className={`text-base font-bold ${isSubscribed ? 'text-white' : 'text-gray-400'}`}>
                          {platform}
                        </p>
                        <p className={`text-sm mt-1 ${isSubscribed ? 'text-netflix-red' : 'text-gray-500'}`}>
                          {isSubscribed ? 'Subscribed' : 'Not Subscribed'}
                        </p>
                      </div>
                      {isSubscribed && (
                        <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 border-white/50">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case 'activity':
        return (
          <div className="space-y-6">
            <div className="rounded-3xl p-8 premium-card">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg">
                  <HistoryIcon size={22} className="text-white" />
                </div>
                <h3 className="text-white font-bold text-2xl">Activity Timeline</h3>
              </div>
              <div className="space-y-4">
                {history.slice(0, 10).map((item, index) => (
                  <div key={item.id} className="flex items-start gap-4 p-6 rounded-2xl border border-white/5 backdrop-blur-sm hover:border-netflix-red/15 transition-all duration-200" style={{background:'linear-gradient(135deg,rgba(15,13,20,0.9),rgba(12,10,18,0.95))'}}>
                    <div className="w-12 h-12 rounded-2xl bg-netflix-red/20 flex items-center justify-center flex-shrink-0 shadow-lg">
                      <PlayIcon size={18} className="text-netflix-red" />
                    </div>
                    <div className="flex-1">
                      <p className="text-white text-base font-medium mb-1">
                        You watched <span className="font-bold text-netflix-red">Movie ID: {item.movie_id}</span>
                      </p>
                      <p className="text-gray-400 text-sm mb-2">
                        {new Date(item.watched_at).toLocaleDateString()} at {new Date(item.watched_at).toLocaleTimeString()}
                      </p>
                      {item.rating && (
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <StarFillIcon
                                key={i}
                                size={14}
                                className={i < item.rating ? 'text-yellow-400' : 'text-gray-600'}
                              />
                            ))}
                          </div>
                          <span className="text-yellow-400 text-sm font-medium">{item.rating}/5</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {history.length === 0 && (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                      <HistoryIcon size={40} className="text-gray-600" />
                    </div>
                    <p className="text-gray-400 text-lg mb-2">No activity yet</p>
                    <p className="text-gray-500 text-sm">Start watching movies to see your activity timeline here</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="space-y-6">
            {/* Profile Settings */}
            <div className="rounded-3xl p-8 premium-card">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-netflix-red to-purple-600 flex items-center justify-center">
                  <UserIcon size={20} className="text-white" />
                </div>
                <h3 className="text-white font-bold text-xl">Profile Information</h3>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="text-gray-400 text-sm mb-2 block">Username</label>
                  <input
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    className="w-full bg-gray-800/50 px-4 py-3 rounded-xl text-white border border-white/10 focus:border-netflix-red transition"
                  />
                </div>
                <div>
                  <label className="text-gray-400 text-sm mb-2 block">Preferred Language</label>
                  <select
                    value={form.preferred_language}
                    onChange={(e) => setForm({ ...form, preferred_language: e.target.value })}
                    className="w-full bg-gray-800/50 px-4 py-3 rounded-xl text-white border border-white/10 focus:border-netflix-red transition"
                  >
                    {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
                  </select>
                </div>
              </div>

              <div className="mt-6">
                <label className="text-gray-400 text-sm mb-2 block">Bio</label>
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  rows={3}
                  className="w-full bg-gray-800/50 px-4 py-3 rounded-xl text-white border border-white/10 focus:border-netflix-red transition resize-none"
                />
              </div>
            </div>

            {/* Favorite Genres */}
            <div className="rounded-3xl p-8 premium-card">
              <div className="flex items-center gap-3 mb-4">
                <FilmIcon size={20} className="text-netflix-red" />
                <h3 className="text-white font-bold text-xl">Favorite Genres</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {GENRES.map((g) => (
                  <button
                    key={g}
                    onClick={() => toggleGenre(g)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                      form.favorite_genres.includes(g)
                        ? 'bg-netflix-red text-white shadow-lg shadow-netflix-red/30'
                        : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700 border border-white/10'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Theme Toggle */}
            <div className="rounded-3xl bg-gradient-to-br from-[#0b0b10] via-[#12111a] to-[#0d0d12]/95 p-8 border border-white/10 backdrop-blur-xl shadow-[0_24px_60px_-35px_rgba(0,0,0,0.72)]">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-netflix-red to-purple-600 flex items-center justify-center shadow-lg shadow-netflix-red/20">
                  <PaletteIcon size={22} className="text-white" />
                </div>
                <h3 className="text-white font-bold text-2xl">Appearance</h3>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-gray-300 text-lg font-medium">Theme:</span>
                <button
                  onClick={toggleTheme}
                  className={`relative w-16 h-9 rounded-full transition-all duration-300 shadow-lg ${
                    theme === 'dark' ? 'bg-gradient-to-r from-netflix-red to-purple-600' : 'bg-gray-600'
                  }`}
                >
                  <div className={`absolute top-1 w-7 h-7 rounded-full bg-white transition-all duration-300 shadow-md flex items-center justify-center ${
                    theme === 'dark' ? 'left-1' : 'left-8'
                  }`}>
                    {theme === 'dark' ? (
                      <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                      </svg>
                    )}
                  </div>
                </button>
                <span className="text-white text-lg font-bold capitalize">{theme} Mode</span>
              </div>
              <p className="text-gray-400 text-sm mt-4">
                Switch between dark and light themes for your viewing experience.
              </p>
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-6">
            {/* Security Overview */}
            <div className="rounded-3xl p-8 premium-card">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center shadow-lg">
                  <ShieldIcon size={22} className="text-white" />
                </div>
                <h3 className="text-white font-bold text-2xl">Security Overview</h3>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="p-6 rounded-2xl bg-green-900/20 border border-green-500/30 backdrop-blur-sm shadow-lg">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center shadow-lg">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <h4 className="text-green-400 font-bold text-lg">Account Secure</h4>
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    Your account is protected with strong security measures and two-factor authentication.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-blue-900/20 border border-blue-500/30 backdrop-blur-sm shadow-lg">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center shadow-lg">
                      <EyeIcon size={20} className="text-white" />
                    </div>
                    <h4 className="text-blue-400 font-bold text-lg">Last Login</h4>
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {loginHistory.length > 0
                      ? `${new Date(loginHistory[0].login_at).toLocaleDateString()} at ${new Date(loginHistory[0].login_at).toLocaleTimeString()}`
                      : 'No login history available'
                    }
                  </p>
                </div>
              </div>

              {/* Active Devices */}
              <div className="rounded-2xl p-6 border border-white/8 backdrop-blur-sm" style={{background:'linear-gradient(135deg,rgba(12,10,18,0.95),rgba(10,8,16,0.98))'}}>
                <h4 className="text-white font-bold mb-4 text-lg flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" clipRule="evenodd" />
                  </svg>
                  Active Devices
                </h4>
                <div className="space-y-3">
                  <div className="rounded-xl p-4 border border-white/8" style={{background:'linear-gradient(135deg,rgba(18,15,26,0.9),rgba(14,12,22,0.95))'}}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-netflix-red flex items-center justify-center">
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-white font-medium">Current Device</p>
                          <p className="text-gray-400 text-sm">Chrome on Windows • Active now</p>
                        </div>
                      </div>
                      <div className="text-green-400 text-sm font-medium">This device</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Change Password */}
            <div className="rounded-3xl p-8 premium-card">
              <h3 className="text-white font-bold text-xl mb-4">Change Password</h3>
              <button
                onClick={handlePasswordChange}
                className="bg-netflix-red px-6 py-3 rounded-xl text-white font-medium hover:bg-netflix-red/80 transition"
              >
                Change Password
              </button>
            </div>

            {/* Login History */}
            <div className="rounded-3xl p-8 premium-card">
              <h3 className="text-white font-bold text-xl mb-4">Login History</h3>
              <div className="space-y-3">
                {loginHistory.slice(0, 5).map(item => (
                  <div key={item.id} className="rounded-xl p-4 border border-white/5" style={{background:'linear-gradient(135deg,rgba(15,13,20,0.9),rgba(12,10,18,0.95))'}}>
                    <div className="flex items-center justify-between">
                      <div className="text-white">{item.ip_address}</div>
                      <div className="text-gray-400 text-sm">{new Date(item.login_at).toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Danger Zone */}
            <div className="rounded-3xl bg-gradient-to-br from-red-900/20 to-red-800/20 border border-red-500/30 p-8 backdrop-blur-xl shadow-2xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-red-600 to-red-700 flex items-center justify-center shadow-lg">
                  <AlertTriangleIcon size={22} className="text-white" />
                </div>
                <h3 className="text-red-400 font-bold text-2xl">Danger Zone</h3>
              </div>
              <div className="bg-red-900/30 rounded-2xl p-6 border border-red-500/20 mb-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center flex-shrink-0">
                    <BanIcon size={20} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-red-300 font-bold text-lg mb-2">Delete Account</h4>
                    <p className="text-gray-300 text-sm leading-relaxed mb-4">
                      Once you delete your account, there is no going back. This action cannot be undone.
                      All your data, watch history, ratings, and preferences will be permanently removed from our servers.
                    </p>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={handleDeleteAccount}
                        className="bg-gradient-to-r from-red-600 to-red-700 px-6 py-3 rounded-xl text-white font-bold hover:from-red-700 hover:to-red-800 transition-all duration-200 shadow-lg hover:shadow-red-500/20"
                      >
                        Delete Account
                      </button>
                      <span className="text-gray-400 text-sm">This action is irreversible</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-[#080808]' : 'bg-gray-100'} pt-24 px-6 md:px-10 pb-16`}>
      <div className="max-w-7xl mx-auto">
        {/* Hero Banner */}
        <div className="relative h-80 md:h-96 rounded-3xl overflow-hidden mb-8 shadow-2xl">
          {/* Background Image or Cinematic Fallback */}
          {user.cover_banner ? (
            <div className="absolute inset-0">
              <img
                src={getCoverBannerUrl(user.cover_banner)}
                alt="Cover Banner"
                className="w-full h-full object-cover"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              <div className="absolute inset-0 bg-black/40"></div>
            </div>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
              {/* Movie poster collage effect */}
              <div className="absolute inset-0 grid grid-cols-8 gap-1 opacity-10">
                {Array.from({ length: 32 }).map((_, i) => (
                  <div key={i} className="bg-gradient-to-br from-netflix-red/40 to-purple-600/40 rounded-sm transform rotate-12"></div>
                ))}
              </div>
              {/* Cinematic overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
            </div>
          )}

          {/* Dark overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent z-10"></div>

          {/* Cover Banner Upload Button */}
          <div className="absolute top-4 right-4 z-20">
            <label className="flex items-center gap-2 px-4 py-2 rounded-xl cursor-pointer transition-all duration-200 hover:scale-105" style={{background:'rgba(0,0,0,0.65)',backdropFilter:'blur(12px)',border:'1px solid rgba(255,255,255,0.25)'}}>
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverBannerUpload}
                className="hidden"
                disabled={uploadingCoverBanner}
              />
              {uploadingCoverBanner ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              )}
              <span className="text-white text-xs font-semibold">{uploadingCoverBanner ? 'Uploading...' : 'Change Banner'}</span>
            </label>
          </div>

          {/* Profile Info Overlay */}
          <div className="absolute inset-0 z-20 flex items-end p-8">
            <div className="flex items-end gap-6 w-full">
              {/* Premium Avatar */}
              <div className="relative group">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-xl border-4 border-white/30 flex items-center justify-center overflow-hidden shadow-2xl ring-4 ring-netflix-red/20 ring-offset-4 ring-offset-transparent">
                  {user.avatar ? (
                    <img
                      src={getAvatarUrl(user.avatar)}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-netflix-red to-purple-600 flex items-center justify-center">
                      <span className="text-white font-bold text-4xl">{user.username.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                </div>
                {/* Premium glow effect */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-netflix-red/30 to-purple-600/30 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></div>
                {/* Upload/Edit button */}
                <label className="absolute -bottom-2 -right-2 w-12 h-12 bg-gradient-to-r from-netflix-red to-purple-600 rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-all duration-200 shadow-xl border-2 border-white/50 hover:border-white">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                    disabled={uploadingAvatar}
                  />
                  {uploadingAvatar ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <EditIcon size={18} className="text-white" />
                  )}
                </label>
              </div>

              {/* User Info */}
              <div className="flex-1">
                <h1 className="text-4xl md:text-5xl font-black text-white mb-2 drop-shadow-lg">{user.username}</h1>
                <p className="text-gray-200 text-lg mb-4 drop-shadow-md">{form.bio || 'Movie enthusiast and streaming platform explorer'}</p>
                <div className="flex items-center gap-4 text-sm text-gray-300">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                    Member since {new Date(user.created_at).toLocaleDateString()}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <FilmIcon size={14} />
                    {stats.total_movies_watched || 0} movies watched
                  </span>
                  {stats.average_rating && (
                    <>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <StarFillIcon size={14} className="text-yellow-400" />
                        {stats.average_rating.toFixed(1)} avg rating
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
          {[
            { id: 'overview', label: 'Overview', icon: DashboardIcon },
            { id: 'activity', label: 'Activity', icon: HistoryIcon },
            { id: 'settings', label: 'Settings', icon: SettingsIcon },
            { id: 'security', label: 'Security', icon: ShieldIcon }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-bold whitespace-nowrap transition-all duration-300 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-netflix-red to-purple-600 text-white shadow-[0_8px_32px_rgba(229,9,20,0.4)] border border-netflix-red/30'
                  : 'tab-inactive text-gray-400'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {renderTabContent()}

        {/* Save Button */}
        {(activeTab === 'settings') && (
          <div className="mt-8">
            <button
              onClick={handleSave}
              disabled={loading}
              className="w-full md:w-auto bg-netflix-red px-8 py-4 rounded-xl text-white font-bold hover:bg-netflix-red/80 disabled:opacity-50 transition shadow-lg"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
