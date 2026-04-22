const IMG_BASE = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';

export const getPosterUrl = (path) =>
  path
    ? `${IMG_BASE}${path}`
    : `https://placehold.co/300x450/1c1c1c/E50914?text=No+Poster&font=inter`;

export const getBackdropUrl = (path) =>
  path ? `${BACKDROP_BASE}${path}` : null;

export const getRatingColor = (rating) => {
  if (rating >= 7.5) return 'text-green-400';
  if (rating >= 5) return 'text-yellow-400';
  return 'text-red-400';
};

export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).getFullYear();
};
