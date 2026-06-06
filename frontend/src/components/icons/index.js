// CineAI Premium Icon System
// All icons: 24x24 grid, consistent 1.5px stroke, neon glow ready

// ── Base wrapper ──────────────────────────────────────────────
const Icon = ({ size, className, children, viewBox = '0 0 24 24' }) => (
  <svg
    width={size}
    height={size}
    viewBox={viewBox}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {children}
  </svg>
);

// ── HOME ─────────────────────────────────────────────────────
export const HomeIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M3 9.5L12 3L21 9.5V20C21 20.55 20.55 21 20 21H15V15H9V21H4C3.45 21 3 20.55 3 20V9.5Z"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </Icon>
);

// ── FILM / MOVIES ─────────────────────────────────────────────
export const FilmIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M7 4V20M17 4V20M2 9H7M17 9H22M2 15H7M17 15H22" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </Icon>
);

// ── SEARCH ────────────────────────────────────────────────────
export const SearchIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.6" />
    <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </Icon>
);

// ── BOOKMARK / WATCHLIST ──────────────────────────────────────
export const BookmarkIcon = ({ size = 22, className = '', filled = false }) => (
  <Icon size={size} className={className}>
    <path d="M5 3H19C19.55 3 20 3.45 20 4V21L12 17L4 21V4C4 3.45 4.45 3 5 3Z"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      fill={filled ? 'currentColor' : 'none'} />
  </Icon>
);

// ── DASHBOARD ─────────────────────────────────────────────────
export const DashboardIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
  </Icon>
);

// ── USER PROFILE ──────────────────────────────────────────────
export const UserIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.6" />
    <path d="M4 20C4 16.686 7.582 14 12 14C16.418 14 20 16.686 20 20"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </Icon>
);

// ── STAR / RATING ─────────────────────────────────────────────
export const StarIcon = ({ size = 22, className = '', filled = false }) => (
  <Icon size={size} className={className}>
    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      fill={filled ? 'currentColor' : 'none'} />
  </Icon>
);

// ── TRENDING ──────────────────────────────────────────────────
export const TrendingIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M22 7L13.5 15.5L8.5 10.5L2 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 7H22V13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </Icon>
);

// ── PLAY BUTTON ───────────────────────────────────────────────
export const PlayIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
    <path d="M10 8.5L16 12L10 15.5V8.5Z" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" fill="currentColor" />
  </Icon>
);

// ── AI BRAIN ──────────────────────────────────────────────────
export const BrainIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M9.5 2C7 2 5 4 5 6.5C3.5 7 2 8.5 2 10.5C2 12.5 3.5 14 5 14.5V17C5 18.1 5.9 19 7 19H17C18.1 19 19 18.1 19 17V14.5C20.5 14 22 12.5 22 10.5C22 8.5 20.5 7 19 6.5C19 4 17 2 14.5 2C13.5 2 12.5 2.5 12 3C11.5 2.5 10.5 2 9.5 2Z"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 3V19M8 8H5M16 8H19M8 13H5M16 13H19"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
  </Icon>
);

// ── CHATBOT ───────────────────────────────────────────────────
export const ChatbotIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M12 2C6.48 2 2 6.48 2 12C2 13.85 2.5 15.55 3.35 17L2 22L7 20.65C8.45 21.5 10.15 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 10H8.01M12 10H12.01M16 10H16.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </Icon>
);

// ── MICROPHONE / VOICE ────────────────────────────────────────
export const MicIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <rect x="9" y="2" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.6" />
    <path d="M5 10C5 14.418 8.134 18 12 18C15.866 18 19 14.418 19 10"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M12 18V22M9 22H15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </Icon>
);

// ── HEART / FAVORITES ─────────────────────────────────────────
export const HeartIcon = ({ size = 22, className = '', filled = false }) => (
  <Icon size={size} className={className}>
    <path d="M20.84 4.61C20.3292 4.099 19.7228 3.69365 19.0554 3.41708C18.3879 3.14052 17.6725 2.99817 16.95 2.99817C16.2275 2.99817 15.5121 3.14052 14.8446 3.41708C14.1772 3.69365 13.5708 4.099 13.06 4.61L12 5.67L10.94 4.61C9.9083 3.5783 8.50903 2.9987 7.05 2.9987C5.59096 2.9987 4.19169 3.5783 3.16 4.61C2.1283 5.6417 1.5487 7.04097 1.5487 8.5C1.5487 9.95903 2.1283 11.3583 3.16 12.39L12 21.23L20.84 12.39C21.351 11.8792 21.7563 11.2728 22.0329 10.6054C22.3095 9.93789 22.4518 9.22248 22.4518 8.5C22.4518 7.77752 22.3095 7.06211 22.0329 6.39464C21.7563 5.72718 21.351 5.1208 20.84 4.61Z"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      fill={filled ? 'currentColor' : 'none'} />
  </Icon>
);

// ── SPARKLES / AI MAGIC ───────────────────────────────────────
export const SparklesIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5L12 2Z"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M19 2L19.75 4.25L22 5L19.75 5.75L19 8L18.25 5.75L16 5L18.25 4.25L19 2Z"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5 16L5.5 17.5L7 18L5.5 18.5L5 20L4.5 18.5L3 18L4.5 17.5L5 16Z"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </Icon>
);

// ── HISTORY ───────────────────────────────────────────────────
export const HistoryIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M3 12C3 7.03 7.03 3 12 3C16.97 3 21 7.03 21 12C21 16.97 16.97 21 12 21C9.27 21 6.84 19.77 5.22 17.83"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M3 7V12H8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 7V12L15 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </Icon>
);

// ── LOGOUT ────────────────────────────────────────────────────
export const LogoutIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 17L21 12L16 7M21 12H9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </Icon>
);

// ── CLAPPERBOARD (Logo) ───────────────────────────────────────
export const ClapperIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M4 8H20V19C20 19.55 19.55 20 19 20H5C4.45 20 4 19.55 4 19V8Z"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4 8L2 5H22L20 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9 5L11 8M14 5L16 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </Icon>
);

// ── MOOD ICONS ────────────────────────────────────────────────
export const MoodHappyIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
    <path d="M8.5 14.5C9.5 16 10.5 16.5 12 16.5C13.5 16.5 14.5 16 15.5 14.5"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="9" cy="10" r="1" fill="currentColor" />
    <circle cx="15" cy="10" r="1" fill="currentColor" />
  </Icon>
);

export const MoodSadIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
    <path d="M8.5 16.5C9.5 15 10.5 14.5 12 14.5C13.5 14.5 14.5 15 15.5 16.5"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="9" cy="10" r="1" fill="currentColor" />
    <circle cx="15" cy="10" r="1" fill="currentColor" />
  </Icon>
);

// ── FILTER ────────────────────────────────────────────────────
export const FilterIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M3 6H21M6 12H18M10 18H14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </Icon>
);

// ── SIMILAR MOVIES ────────────────────────────────────────────
export const SimilarIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <rect x="2" y="6" width="10" height="13" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
    <rect x="14" y="3" width="8" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
    <path d="M14 16L22 16M18 13V19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </Icon>
);

// ── NOTIFICATION ──────────────────────────────────────────────
export const BellIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </Icon>
);

// ── SECTION ICONS ─────────────────────────────────────────────
export const TrendingUpIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <polyline points="17 6 23 6 23 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Icon>
);

export const StarFillIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
      fill="currentColor" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
  </Icon>
);

export const ZapIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </Icon>
);

export const CompassIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6" fill="none"/>
    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"
      fill="currentColor" stroke="currentColor" strokeWidth="1.2"/>
  </Icon>
);

export const SmileIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6" fill="none"/>
    <path d="M8 14s1.5 2 4 2 4-2 4-2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none"/>
    <line x1="9" y1="9" x2="9.01" y2="9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
    <line x1="15" y1="9" x2="15.01" y2="9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
  </Icon>
);

export const FrownIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6" fill="none"/>
    <path d="M16 16s-1.5-2-4-2-4 2-4 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none"/>
    <line x1="9" y1="9" x2="9.01" y2="9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
    <line x1="15" y1="9" x2="15.01" y2="9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
  </Icon>
);

export const AlertTriangleIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="12" y1="17" x2="12.01" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </Icon>
);

export const SwordIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="13" y1="19" x2="19" y2="13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="16" y1="16" x2="20" y2="20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="19" y1="21" x2="21" y2="19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
  </Icon>
);

export const RocketIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Icon>
);

export const PaletteIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/>
    <circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/>
    <circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>
    <circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/>
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8z"
      stroke="currentColor" strokeWidth="1.6" fill="none"/>
  </Icon>
);

export const GridIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.6" fill="none"/>
    <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.6" fill="none"/>
    <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.6" fill="none"/>
    <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.6" fill="none"/>
  </Icon>
);

export const ChevronRightIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <polyline points="9 18 15 12 9 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Icon>
);

export const ShuffleIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <polyline points="16 3 21 3 21 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="4" y1="20" x2="21" y2="3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <polyline points="21 16 21 21 16 21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="15" y1="15" x2="21" y2="21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="4" y1="4" x2="9" y2="9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
  </Icon>
);

export const UsersIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.6"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
  </Icon>
);

export const ShieldIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Icon>
);

export const SettingsIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="currentColor" strokeWidth="1.6" fill="none"/>
  </Icon>
);

export const BarChartIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <line x1="18" y1="20" x2="18" y2="10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="12" y1="20" x2="12" y2="4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="6" y1="20" x2="6" y2="14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
  </Icon>
);

export const TrashIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M19 6l-1 14H6L5 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <path d="M9 6V4h6v2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Icon>
);

export const EditIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Icon>
);

export const PlusIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
  </Icon>
);

export const EyeIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="1.6" fill="none"/>
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6"/>
  </Icon>
);

export const BanIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6"/>
    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
  </Icon>
);

export const UploadIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <polyline points="16 16 12 12 8 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="12" y1="12" x2="12" y2="21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Icon>
);

export const ActivityIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Icon>
);

export const MessageSquareIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Icon>
);

export const AlertCircleIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6"/>
    <line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </Icon>
);

export const ToggleIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <rect x="1" y="5" width="22" height="14" rx="7" stroke="currentColor" strokeWidth="1.6" fill="none"/>
    <circle cx="16" cy="12" r="3" fill="currentColor"/>
  </Icon>
);

export const KeyIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Icon>
);

export const LockIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="1.6" fill="none"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
  </Icon>
);

export const GlobeIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6"/>
    <line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="1.6"/>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke="currentColor" strokeWidth="1.6" fill="none"/>
  </Icon>
);

export const SunIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.6"/>
    <line x1="12" y1="1" x2="12" y2="3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="12" y1="21" x2="12" y2="23" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="1" y1="12" x2="3" y2="12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="21" y1="12" x2="23" y2="12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
  </Icon>
);

export const MoonIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Icon>
);

export const CalendarIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.6" fill="none"/>
    <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
  </Icon>
);

export const CheckIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <polyline points="20 6 9 17 4 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Icon>
);

export const XIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
  </Icon>
);

export const ChevronDownIcon = ({ size = 22, className = '' }) => (
  <Icon size={size} className={className}>
    <polyline points="6 9 12 15 18 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Icon>
);
