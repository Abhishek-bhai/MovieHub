// OTT Platform SVG icons as React components

export const OTT_PLATFORMS = [
  {
    name: 'Netflix',
    color: '#E50914',
    bg: 'rgba(229,9,20,0.12)',
    border: 'rgba(229,9,20,0.25)',
    icon: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#E50914">
        <path d="M5 3h3.5l3.5 9.5V3H15v18h-3.5L8 11.5V21H5V3z"/>
      </svg>
    ),
    searchUrl: (title) => `https://www.netflix.com/search?q=${encodeURIComponent(title)}`,
  },
  {
    name: 'Prime Video',
    color: '#00A8E1',
    bg: 'rgba(0,168,225,0.12)',
    border: 'rgba(0,168,225,0.25)',
    icon: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M12 4L4 8v8l8 4 8-4V8L12 4z" stroke="#00A8E1" strokeWidth="1.6" strokeLinejoin="round"/>
        <path d="M4 8l8 4 8-4M12 12v8" stroke="#00A8E1" strokeWidth="1.6" strokeLinecap="round"/>
      </svg>
    ),
    searchUrl: (title) => `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodeURIComponent(title)}`,
  },
  {
    name: 'Disney+',
    color: '#4A90D9',
    bg: 'rgba(74,144,217,0.12)',
    border: 'rgba(74,144,217,0.25)',
    icon: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="#4A90D9" strokeWidth="1.6"/>
        <path d="M8 12c0-2.2 1.8-4 4-4s4 1.8 4 4-1.8 4-4 4" stroke="#4A90D9" strokeWidth="1.6" strokeLinecap="round"/>
        <path d="M12 8v8M8 12h8" stroke="#4A90D9" strokeWidth="1.4" strokeLinecap="round" opacity="0.5"/>
      </svg>
    ),
    searchUrl: (title) => `https://www.disneyplus.com/search?q=${encodeURIComponent(title)}`,
  },
  {
    name: 'Apple TV+',
    color: '#aaaaaa',
    bg: 'rgba(170,170,170,0.12)',
    border: 'rgba(170,170,170,0.25)',
    icon: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M12 4C10 4 8.5 5 8 6.5c1.5 0 3-1 4-2.5zM8 6.5C6 7 4 9 4 12c0 4 3 8 5 8 1 0 2-.5 3-.5s2 .5 3 .5c2 0 5-4 5-8 0-3-2-5-4-5.5" stroke="#aaa" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    searchUrl: (title) => `https://tv.apple.com/search?term=${encodeURIComponent(title)}`,
  },
  {
    name: 'JioCinema',
    color: '#7B2FF7',
    bg: 'rgba(123,47,247,0.12)',
    border: 'rgba(123,47,247,0.25)',
    icon: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="5" width="18" height="14" rx="2" stroke="#7B2FF7" strokeWidth="1.6"/>
        <path d="M10 9l5 3-5 3V9z" fill="#7B2FF7"/>
      </svg>
    ),
    searchUrl: (title) => `https://www.jiocinema.com/search/${encodeURIComponent(title)}`,
  },
  {
    name: 'Hotstar',
    color: '#1F80E0',
    bg: 'rgba(31,128,224,0.12)',
    border: 'rgba(31,128,224,0.25)',
    icon: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
          stroke="#1F80E0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    searchUrl: (title) => `https://www.hotstar.com/in/search?q=${encodeURIComponent(title)}`,
  },
  {
    name: 'SonyLIV',
    color: '#E8001C',
    bg: 'rgba(232,0,28,0.12)',
    border: 'rgba(232,0,28,0.25)',
    icon: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="#E8001C" strokeWidth="1.6"/>
        <path d="M9 9h3a3 3 0 0 1 0 6H9V9z" stroke="#E8001C" strokeWidth="1.4" strokeLinejoin="round"/>
      </svg>
    ),
    searchUrl: (title) => `https://www.sonyliv.com/search?keyword=${encodeURIComponent(title)}`,
  },
  {
    name: 'ZEE5',
    color: '#9B59B6',
    bg: 'rgba(155,89,182,0.12)',
    border: 'rgba(155,89,182,0.25)',
    icon: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="5" width="18" height="14" rx="2" stroke="#9B59B6" strokeWidth="1.6"/>
        <path d="M7 9h10L7 15h10" stroke="#9B59B6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    searchUrl: (title) => `https://www.zee5.com/search?q=${encodeURIComponent(title)}`,
  },
];

export const getOTTLinks = (title) =>
  OTT_PLATFORMS.map((p) => ({ ...p, url: p.searchUrl(title) }));
