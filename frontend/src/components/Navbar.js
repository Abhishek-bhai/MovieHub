import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { X, Menu } from 'lucide-react';
import {
  HomeIcon, FilmIcon, SearchIcon, BookmarkIcon, DashboardIcon,
  UserIcon, LogoutIcon, ClapperIcon, HeartIcon
} from './icons';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { logout } from '../api';
import toast from 'react-hot-toast';

const NAV_LINKS = [
  { to: '/',                icon: HomeIcon,      key: 'home' },
  { to: '/movies',          icon: FilmIcon,      key: 'movies' },
  { to: '/recommendations', icon: HeartIcon,       key: 'forYou' },
  { to: '/watchlist',       icon: BookmarkIcon,  key: 'watchlist' },
  { to: '/dashboard',       icon: DashboardIcon, key: 'dashboard' },
];

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const { lang, toggleLang, t } = useLang();
  const [searchQuery, setSearchQuery] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleLogout = async () => {
    try { await logout(); } catch {}
    logoutUser();
    toast.success('Logged out!');
    navigate('/login');
    setShowMenu(false);
  };

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <>
      <nav className="fixed top-0 w-full z-50 px-6 py-3"
        style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 80%, transparent 100%)' }}
      >
        <div className="max-w-screen-xl mx-auto flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-200"
              style={{ background: 'linear-gradient(135deg, #E50914 0%, #b20710 100%)', boxShadow: '0 0 20px rgba(229,9,20,0.4)' }}
            >
              <ClapperIcon size={18} className="text-white" />
            </div>
            <span className="text-white font-black text-xl tracking-tight">
              Movie<span className="text-netflix-red">Hub</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ to, icon: Icon, key }) => (
              <Link key={to} to={to}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive(to)
                    ? 'bg-white/15 text-white shadow-inner'
                    : 'text-gray-400 hover:text-white hover:bg-white/8'
                }`}
              >
                <Icon size={15} strokeWidth={isActive(to) ? 2.5 : 2} />
                {t(key)}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">

            {/* Search */}
            <form onSubmit={handleSearch} className="relative hidden sm:block">
              <SearchIcon size={14} className="absolute left-3 top-2.5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="text-white text-sm pl-9 pr-4 py-2 rounded-xl w-44 focus:w-56 transition-all duration-300 focus:outline-none"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  backdropFilter: 'blur(10px)',
                }}
                onFocus={(e) => e.target.style.borderColor = '#E50914'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.12)'}
              />
            </form>

            {/* Language Toggle */}
            <button onClick={toggleLang}
              className="hidden md:flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-white transition px-2 py-1.5 rounded-lg hover:bg-white/10"
            >
              {lang === 'en' ? '🇮🇳' : '🇬🇧'}
            </button>

            {/* User */}
            {user ? (
              <div className="relative">
                <button onClick={() => setShowMenu(!showMenu)}
                  className="flex items-center gap-2 hover:opacity-90 transition"
                >
                  <div className="w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center font-black text-white text-sm flex-shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, #E50914, #b20710)',
                      boxShadow: '0 0 15px rgba(229,9,20,0.35)',
                    }}
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar.startsWith('http') ? user.avatar : `http://localhost:8000${user.avatar}`}
                        alt={user.username}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }}
                      />
                    ) : null}
                    <span style={{display: user.avatar ? 'none' : 'flex'}}>{user.username?.[0]?.toUpperCase()}</span>
                  </div>
                </button>

                {showMenu && (
                  <div className="absolute right-0 mt-2 w-52 rounded-2xl shadow-2xl overflow-hidden z-50"
                    style={{
                      background: 'rgba(18,18,18,0.97)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      backdropFilter: 'blur(20px)',
                      boxShadow: '0 25px 50px rgba(0,0,0,0.8), 0 0 0 1px rgba(229,9,20,0.1)',
                    }}
                  >
                    <div className="px-4 py-3 border-b border-white/8">
                      <p className="text-white font-semibold text-sm">{user.username}</p>
                      <p className="text-gray-500 text-xs truncate">{user.email}</p>
                    </div>
                    {[
                      { to: '/profile',   icon: UserIcon,      label: t('profile') },
                      { to: '/watchlist', icon: BookmarkIcon,  label: t('watchlist') },
                      { to: '/dashboard', icon: DashboardIcon, label: t('dashboard') },
                    ].map(({ to, icon: Icon, label }) => (
                      <Link key={to} to={to}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/8 transition"
                        onClick={() => setShowMenu(false)}
                      >
                        <Icon size={15} strokeWidth={1.8} className="text-gray-500" />
                        {label}
                      </Link>
                    ))}
                    <button onClick={toggleLang}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/8 transition w-full text-left"
                    >
                      <span className="text-base">{lang === 'en' ? '🇮🇳' : '🇬🇧'}</span>
                      {lang === 'en' ? 'हिंदी में बदलें' : 'Switch to English'}
                    </button>
                    <div className="border-t border-white/8">
                      <button onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition w-full text-left"
                      >
                        <LogoutIcon size={15} className="" />
                        {t('signOut')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login"
                className="text-white px-5 py-2 rounded-xl text-sm font-semibold transition shadow-lg"
                style={{ background: 'linear-gradient(135deg, #E50914, #b20710)', boxShadow: '0 0 20px rgba(229,9,20,0.3)' }}
              >
                {t('signIn')}
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-gray-300 hover:text-white">
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden mt-3 rounded-2xl p-3 flex flex-col gap-1"
            style={{ background: 'rgba(18,18,18,0.97)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(20px)' }}
          >
            {NAV_LINKS.map(({ to, icon: Icon, key }) => (
              <Link key={to} to={to}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                  isActive(to) ? 'bg-netflix-red/20 text-white' : 'text-gray-400 hover:text-white hover:bg-white/8'
                }`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={16} strokeWidth={2} /> {t(key)}
              </Link>
            ))}
          </div>
        )}
      </nav>
    </>
  );
}
