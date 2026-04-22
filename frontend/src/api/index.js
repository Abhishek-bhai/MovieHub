import axios from 'axios';

// Backend API - sab kuch backend ke through
const api = axios.create({
  baseURL: 'http://localhost:8000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Token ${token}`;
  return config;
});

// Simple memory cache - frontend pe bhi cache rakho
const cache = {};
const TTL = 5 * 60 * 1000;

const cachedGet = async (url) => {
  if (cache[url] && Date.now() - cache[url].t < TTL) return cache[url].d;
  const res = await api.get(url);
  cache[url] = { d: res, t: Date.now() };
  return res;
};

// Auth
export const register = (data) => api.post('/users/register/', data);
export const login = (data) => api.post('/users/login/', data);
export const logout = () => api.post('/users/logout/');
export const getProfile = () => api.get('/users/profile/');
export const updateProfile = (data) => api.put('/users/profile/', data);

// Watchlist & History
export const getWatchlist = () => api.get('/users/watchlist/');
export const toggleWatchlist = (movie_id) => api.post('/users/watchlist/', { movie_id });
export const getHistory = () => api.get('/users/history/');
export const addHistory = (movie_id, rating = null) => api.post('/users/history/', { movie_id, rating });

// Movies - backend ke through (cached)
export const getTrending = () => cachedGet('/movies/trending/');
export const getTopRated = () => cachedGet('/movies/top-rated/');
export const getMovieDetail = (id) => cachedGet(`/movies/${id}/`);
export const searchMovies = (q) => api.get(`/movies/search/?q=${q}`);
export const getGenres = () => cachedGet('/movies/genres/');
export const getByGenre = (id) => cachedGet(`/movies/genre/${id}/`);
export const surpriseMe = () => api.get('/movies/surprise/');
export const getMoodMovies = (mood) => cachedGet(`/movies/mood/?mood=${mood}`);

// Recommendations
export const getPersonalized = () => api.get('/recommendations/personalized/');
export const getSimilar = (id) => cachedGet(`/recommendations/similar/${id}/`);
export const chatbotSearch = (q) => api.get(`/recommendations/chatbot/?q=${encodeURIComponent(q)}`);

export default api;
