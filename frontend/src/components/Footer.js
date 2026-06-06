import { Link } from 'react-router-dom';
import { ClapperIcon, HomeIcon, FilmIcon, HeartIcon, BookmarkIcon, DashboardIcon, BrainIcon, SparklesIcon, SearchIcon, GridIcon } from './icons';

// Social SVG Icons
const GithubIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/>
  </svg>
);

const LinkedinIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

const InstagramIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
  </svg>
);

const NAV_LINKS = [
  { to: '/',                label: 'Home',       icon: HomeIcon },
  { to: '/movies',          label: 'Movies',     icon: FilmIcon },
  { to: '/recommendations', label: 'For You',    icon: HeartIcon },
  { to: '/watchlist',       label: 'Watchlist',  icon: BookmarkIcon },
  { to: '/dashboard',       label: 'Dashboard',  icon: DashboardIcon },
];

const FEATURES = [
  { icon: BrainIcon,    label: 'AI Recommendations' },
  { icon: SparklesIcon, label: 'Mood-Based Suggestions' },
  { icon: SearchIcon,   label: 'Smart Search' },
  { icon: GridIcon,     label: 'Analytics Dashboard' },
];

const SUPPORT = [
  { label: 'Help Center',     href: '#' },
  { label: 'Contact Us',      href: '#' },
  { label: 'FAQ',             href: '#' },
  { label: 'Privacy Policy',  href: '#' },
  { label: 'Terms of Service',href: '#' },
];

const SOCIALS = [
  { icon: GithubIcon,    href: 'https://github.com/Gh0stHun7er',                                    label: 'GitHub' },
  { icon: LinkedinIcon,  href: 'https://www.linkedin.com/in/abhishek-chouhan-826a05389',             label: 'LinkedIn' },
  { icon: InstagramIcon, href: 'https://www.instagram.com',                                          label: 'Instagram' },
];

export default function Footer() {
  return (
    <footer style={{ background: '#0a0a0a', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="max-w-screen-xl mx-auto px-6 md:px-10 pt-14 pb-8">

        {/* Main Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">

          {/* ── Branding ── */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4 group w-fit">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#E50914,#b20710)', boxShadow: '0 0 16px rgba(229,9,20,0.35)' }}>
                <ClapperIcon size={18} className="text-white" />
              </div>
              <span className="text-white font-black text-xl tracking-tight">
                Movie<span className="text-netflix-red">Hub</span>
              </span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed mb-6 max-w-xs">
              AI-powered movie recommendations tailored to your taste, mood, and preferences.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-3">
              {SOCIALS.map(({ icon: Icon, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: '#6b7280' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(229,9,20,0.15)'; e.currentTarget.style.borderColor = 'rgba(229,9,20,0.3)'; e.currentTarget.style.color = '#E50914'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#6b7280'; }}
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* ── Navigation ── */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase"
              style={{ letterSpacing: '0.08em' }}>
              Navigate
            </h4>
            <ul className="space-y-3">
              {NAV_LINKS.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <Link to={to}
                    className="flex items-center gap-2 text-sm transition-all duration-200 group"
                    style={{ color: '#6b7280' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                    onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}
                  >
                    <Icon size={13} className="flex-shrink-0 transition-colors duration-200" />
                    <span className="group-hover:translate-x-0.5 transition-transform duration-200">{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Features ── */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase"
              style={{ letterSpacing: '0.08em' }}>
              Features
            </h4>
            <ul className="space-y-3">
              {FEATURES.map(({ icon: Icon, label }) => (
                <li key={label}>
                  <span className="flex items-center gap-2 text-sm cursor-default transition-all duration-200 group"
                    style={{ color: '#6b7280' }}>
                    <Icon size={13} className="flex-shrink-0" />
                    <span>{label}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Support ── */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase"
              style={{ letterSpacing: '0.08em' }}>
              Support
            </h4>
            <ul className="space-y-3">
              {SUPPORT.map(({ label, href }) => (
                <li key={label}>
                  <a href={href}
                    className="text-sm transition-all duration-200"
                    style={{ color: '#6b7280' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                    onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '24px' }} />

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-600 text-xs">
            © 2026 MovieHub. All rights reserved.
          </p>

          <div className="flex items-center gap-1.5">
            <span className="text-gray-600 text-xs">Made with</span>
            <HeartIcon size={12} className="text-netflix-red" filled />
            <span className="text-gray-600 text-xs">by</span>
            <a href="https://github.com/Gh0stHun7er" target="_blank" rel="noreferrer"
              className="text-xs font-medium transition-colors duration-200"
              style={{ color: '#6b7280' }}
              onMouseEnter={e => e.currentTarget.style.color = '#E50914'}
              onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}
            >
              Abhishek Chouhan
            </a>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={() => {}} className="text-xs transition-colors duration-200"
              style={{ color: '#4b5563', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
              onMouseEnter={e => e.currentTarget.style.color = '#9ca3af'}
              onMouseLeave={e => e.currentTarget.style.color = '#4b5563'}
            >Privacy</button>
            <button onClick={() => {}} className="text-xs transition-colors duration-200"
              style={{ color: '#4b5563', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
              onMouseEnter={e => e.currentTarget.style.color = '#9ca3af'}
              onMouseLeave={e => e.currentTarget.style.color = '#4b5563'}
            >Terms</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
