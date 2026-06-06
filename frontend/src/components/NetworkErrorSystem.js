import { motion, AnimatePresence } from 'framer-motion';

// ── Shared fade-in wrapper ────────────────────────────────────
const Fade = ({ children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -16 }}
    transition={{ duration: 0.4, ease: 'easeOut' }}
    className={className}
  >
    {children}
  </motion.div>
);

// ── SVG Icons (self-contained, no external deps) ─────────────
const WifiOffIcon = () => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
    <path d="M1 1l22 22" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M10.71 5.05A16 16 0 0 1 22.56 9" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M8.53 16.11a6 6 0 0 1 6.95 0" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round"/>
    <circle cx="12" cy="20" r="1" fill="#ef4444"/>
  </svg>
);

const ServerErrorIcon = () => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
    <rect x="2" y="3" width="20" height="5" rx="1.5" stroke="#f97316" strokeWidth="1.8"/>
    <rect x="2" y="10" width="20" height="5" rx="1.5" stroke="#f97316" strokeWidth="1.8"/>
    <rect x="2" y="17" width="20" height="4" rx="1.5" stroke="#6b7280" strokeWidth="1.8"/>
    <circle cx="18" cy="5.5" r="1" fill="#22c55e"/>
    <circle cx="18" cy="12.5" r="1" fill="#ef4444"/>
    <path d="M12 13.5v2M12 16.5v.5" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const NotFoundIcon = () => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
    <circle cx="11" cy="11" r="8" stroke="#a78bfa" strokeWidth="1.8"/>
    <path d="M21 21l-4.35-4.35" stroke="#a78bfa" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M8.5 8.5l5 5M13.5 8.5l-5 5" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>
);

const ApiFailIcon = () => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
      stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="12" y1="9" x2="12" y2="13" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round"/>
    <circle cx="12" cy="17" r="1" fill="#fbbf24"/>
  </svg>
);

const SlowIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="9" stroke="#fbbf24" strokeWidth="1.8"/>
    <path d="M12 7v5l3 3" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>
);

const RefreshIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M23 4v6h-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const HomeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M3 9.5L12 3L21 9.5V20C21 20.55 20.55 21 20 21H15V15H9V21H4C3.45 21 3 20.55 3 20V9.5Z"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// ── Reusable action buttons ───────────────────────────────────
function RetryButton({ onClick, label = 'Try Again' }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white transition-all duration-200 active:scale-95 hover:opacity-90"
      style={{ background: 'linear-gradient(135deg,#E50914,#b20710)', boxShadow: '0 0 20px rgba(229,9,20,0.35)' }}
    >
      <RefreshIcon /> {label}
    </button>
  );
}

function HomeButton() {
  return (
    <a
      href="/"
      className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-200 active:scale-95"
      style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', color: '#d1d5db' }}
    >
      <HomeIcon /> Go Home
    </a>
  );
}

// ── 1. No Internet Full-Screen Overlay ───────────────────────
export function NoInternetScreen({ onRetry }) {
  return (
    <AnimatePresence>
      <motion.div
        key="no-internet"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex items-center justify-center"
        style={{ background: 'radial-gradient(ellipse at center, #1a0a0a 0%, #0f0f0f 70%)' }}
      >
        {/* Ambient glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #ef4444 0%, transparent 70%)', filter: 'blur(60px)' }} />
        </div>

        <Fade className="relative z-10 flex flex-col items-center text-center px-6 max-w-md w-full">
          {/* Icon with pulse ring */}
          <div className="relative mb-8">
            <div className="absolute inset-0 rounded-full animate-ping opacity-20"
              style={{ background: 'rgba(239,68,68,0.4)', animationDuration: '2s' }} />
            <div className="relative w-28 h-28 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}>
              <WifiOffIcon />
            </div>
          </div>

          {/* Text */}
          <div className="mb-2 px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase"
            style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' }}>
            No Connection
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-white mt-4 mb-3 leading-tight">
            You're Offline
          </h1>
          <p className="text-gray-400 text-sm leading-relaxed mb-8 max-w-xs">
            Looks like your internet connection dropped. Check your Wi-Fi or mobile data and try again.
          </p>

          {/* Actions */}
          <div className="flex gap-3 flex-wrap justify-center">
            <RetryButton onClick={onRetry} label="Retry Connection" />
            <HomeButton />
          </div>

          {/* Cached data hint */}
          <p className="mt-8 text-xs text-gray-600">
            Some cached content may still be available below ↓
          </p>
        </Fade>
      </motion.div>
    </AnimatePresence>
  );
}

// ── 2. Slow Network Card (inline, shown after 8s) ─────────────
export function SlowNetworkCard({ onRetry }) {
  return (
    <Fade>
      <div className="rounded-2xl p-5 flex items-start gap-4 my-6"
        style={{ background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.2)' }}>
        <div className="flex-shrink-0 mt-0.5">
          <SlowIcon />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-amber-400 mb-1">Taking longer than usual</p>
          <p className="text-xs text-gray-400 leading-relaxed">
            Your connection seems slow or the server is busy. You can wait or retry.
          </p>
        </div>
        <button
          onClick={onRetry}
          className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95"
          style={{ background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.25)', color: '#fbbf24' }}
        >
          <RefreshIcon /> Retry
        </button>
      </div>
    </Fade>
  );
}

// ── 3. Skeleton Row (movie cards) ─────────────────────────────
export function SkeletonMovieRow({ count = 6, title = true }) {
  return (
    <div className="mb-10">
      {title && <div className="h-5 w-44 rounded-lg mb-4 skeleton-shimmer" />}
      <div className="flex gap-3 overflow-hidden">
        {[...Array(count)].map((_, i) => (
          <div key={i} className="flex-shrink-0 w-40" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="w-40 h-60 rounded-xl mb-2 skeleton-shimmer" />
            <div className="h-3 w-28 rounded skeleton-shimmer mb-1.5" />
            <div className="h-3 w-16 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 12 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {[...Array(count)].map((_, i) => (
        <div key={i} style={{ animationDelay: `${i * 60}ms` }}>
          <div className="h-60 rounded-xl skeleton-shimmer mb-2" />
          <div className="h-3 w-3/4 rounded skeleton-shimmer mb-1.5" />
          <div className="h-3 w-1/2 rounded skeleton-shimmer" />
        </div>
      ))}
    </div>
  );
}

// ── 4. Cached Data Banner ─────────────────────────────────────
export function CachedDataBanner({ savedAt }) {
  const timeAgo = savedAt
    ? (() => {
        const mins = Math.floor((Date.now() - savedAt) / 60000);
        if (mins < 1) return 'just now';
        if (mins < 60) return `${mins}m ago`;
        return `${Math.floor(mins / 60)}h ago`;
      })()
    : null;

  return (
    <Fade>
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-6"
        style={{ background: 'rgba(251,191,36,0.07)', border: '1px solid rgba(251,191,36,0.18)' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5L12 2Z"
            stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <p className="text-xs text-amber-400 font-medium">
          Showing cached data{timeAgo ? ` · saved ${timeAgo}` : ''}. Connect to refresh.
        </p>
      </div>
    </Fade>
  );
}

// ── 5. Error Pages ────────────────────────────────────────────
function ErrorPage({ icon, badge, badgeColor, title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center px-6">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full opacity-8"
          style={{ background: `radial-gradient(circle, ${badgeColor}33 0%, transparent 70%)`, filter: 'blur(80px)' }} />
      </div>
      <Fade className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
        <div className="w-28 h-28 rounded-full flex items-center justify-center mb-6"
          style={{ background: `${badgeColor}12`, border: `1px solid ${badgeColor}30` }}>
          {icon}
        </div>
        <div className="px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase mb-4"
          style={{ background: `${badgeColor}15`, border: `1px solid ${badgeColor}30`, color: badgeColor }}>
          {badge}
        </div>
        <h1 className="text-3xl font-black text-white mb-3">{title}</h1>
        <p className="text-gray-400 text-sm leading-relaxed mb-8">{subtitle}</p>
        <div className="flex gap-3 flex-wrap justify-center">{children}</div>
      </Fade>
    </div>
  );
}

export function NetworkErrorPage({ onRetry }) {
  return (
    <ErrorPage
      icon={<WifiOffIcon />}
      badge="Network Error"
      badgeColor="#ef4444"
      title="Connection Failed"
      subtitle="We couldn't reach the server. Check your internet connection and try again."
    >
      <RetryButton onClick={onRetry || (() => window.location.reload())} />
      <HomeButton />
    </ErrorPage>
  );
}

export function ServerErrorPage({ onRetry }) {
  return (
    <ErrorPage
      icon={<ServerErrorIcon />}
      badge="Server Error 500"
      badgeColor="#f97316"
      title="Something Went Wrong"
      subtitle="Our servers are having a moment. This is on us — please try again in a bit."
    >
      <RetryButton onClick={onRetry || (() => window.location.reload())} />
      <HomeButton />
    </ErrorPage>
  );
}

export function NotFoundPage() {
  return (
    <ErrorPage
      icon={<NotFoundIcon />}
      badge="404 Not Found"
      badgeColor="#a78bfa"
      title="Page Not Found"
      subtitle="The page you're looking for doesn't exist or has been moved."
    >
      <HomeButton />
    </ErrorPage>
  );
}

export function ApiFailurePage({ onRetry }) {
  return (
    <ErrorPage
      icon={<ApiFailIcon />}
      badge="API Failure"
      badgeColor="#fbbf24"
      title="Data Unavailable"
      subtitle="We couldn't load the movie data right now. This might be a temporary issue."
    >
      <RetryButton onClick={onRetry || (() => window.location.reload())} />
      <HomeButton />
    </ErrorPage>
  );
}
