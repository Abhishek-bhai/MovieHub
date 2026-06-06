const IMG_BASE      = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';

// Inline SVG fallback — no external request, instant render
const FALLBACK_POSTER = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='450' viewBox='0 0 300 450'%3E%3Crect width='300' height='450' fill='%231c1c1c'/%3E%3Crect x='2' y='2' width='296' height='446' fill='none' stroke='%23333' stroke-width='1'/%3E%3Cg transform='translate(150,200)'%3E%3Crect x='-30' y='-22' width='60' height='44' rx='4' fill='none' stroke='%23555' stroke-width='2'/%3E%3Cpath d='M-20,-10 L-20,10 L-8,-10 L-8,10 M-4,-10 L-4,10 M2,-10 L2,10 L14,-10 L14,10 M18,-10 L18,10' stroke='%23555' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/g%3E%3Ctext x='150' y='260' text-anchor='middle' fill='%23555' font-family='sans-serif' font-size='11'%3ENo Poster%3C/text%3E%3C/svg%3E`;

export const getPosterUrl = (path) =>
  path ? `${IMG_BASE}${path}` : FALLBACK_POSTER;

export const getBackdropUrl = (path) =>
  path ? `${BACKDROP_BASE}${path}` : null;

// Resolves avatar URL for both local dev and production
export const getAvatarUrl = (avatar) => {
  if (!avatar) return null;
  if (avatar.startsWith('http')) return avatar;
  return `http://localhost:8000${avatar}`;
};

export const getCoverBannerUrl = (banner) => {
  if (!banner) return null;
  if (banner.startsWith('http')) return banner;
  return `http://localhost:8000${banner}`;
};

export const getRatingColor = (rating) => {
  if (!rating) return 'text-gray-500';
  if (rating >= 7.5) return 'text-green-400';
  if (rating >= 5)   return 'text-yellow-400';
  return 'text-red-400';
};

export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).getFullYear();
};
