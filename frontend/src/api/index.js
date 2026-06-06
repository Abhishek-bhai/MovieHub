import axios from 'axios';
import toast from 'react-hot-toast';
import { saveToOfflineCache } from '../hooks/useNetworkStatus';

const TMDB_KEY = '378adab0958175b68a5820372341541c';
const TIMEOUT  = 20000;

// ── TMDB direct client ────────────────────────────────────────
const tmdb = axios.create({
  baseURL: 'https://api.themoviedb.org/3',
  timeout: TIMEOUT,
});

// ── Memory cache (5 min) ─────────────────────────────────────
const memCache = {};
const TTL = 5 * 60 * 1000;

// ── Core TMDB fetcher ─────────────────────────────────────────
const tmdbGet = async (url, params = {}, signal = null) => {
  const key = url + JSON.stringify(params);
  if (memCache[key] && Date.now() - memCache[key].t < TTL) {
    return { data: memCache[key].d, error: null };
  }
  try {
    const res = await tmdb.get(url, {
      params: { api_key: TMDB_KEY, ...params },
      ...(signal ? { signal } : {}),
    });
    const d = res.data?.results ?? res.data?.genres ?? res.data;
    memCache[key] = { d, t: Date.now() };
    return { data: d, error: null };
  } catch (e) {
    const isCanceled =
      axios.isCancel(e) ||
      e?.code === 'ERR_CANCELED' ||
      e?.code === 'ECONNABORTED' ||
      e?.name === 'CanceledError' ||
      e?.name === 'AbortError';
    if (isCanceled) return { data: [], error: null };
    // Real API failure — surface the error so UI can show fallback
    console.error('[TMDB]', url, e?.response?.status, e?.message);
    return { data: [], error: e?.response?.status || 'network' };
  }
};

// ── Backend API (auth + user data only) ───────────────────────
const api = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000/api',
  timeout: TIMEOUT,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Token ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (
      err?.code === 'ERR_CANCELED' ||
      err?.code === 'ECONNABORTED' ||
      err?.message === 'Request aborted' ||
      err?.message === 'canceled'
    ) {
      return Promise.resolve({ data: [] });
    }
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      if (!err.response) {
        toast.error('Cannot reach server. Are you online?', {
          id: 'server-unreachable',
          style: { background: '#1c1c1c', color: '#fff', border: '1px solid #ef4444' },
        });
      } else if (status >= 500) {
        toast.error('Server error. Please try again later.', {
          id: 'server-error',
          style: { background: '#1c1c1c', color: '#fff', border: '1px solid #f97316' },
        });
      }
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────
export const register = (data) => api.post('/users/register/', data);
export const login    = (data) => api.post('/users/login/', data);
export const logout   = ()     => api.post('/users/logout/');
export const getProfile    = ()     => api.get('/users/profile/');
export const updateProfile = (data) => api.put('/users/profile/', data);
export const uploadAvatar  = (file) => {
  const formData = new FormData();
  formData.append('avatar', file);
  return api.post('/users/upload-avatar/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
export const uploadCoverBanner = (file) => {
  const formData = new FormData();
  formData.append('cover_banner', file);
  return api.post('/users/upload-cover-banner/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

// ── Watchlist & History ───────────────────────────────────────
export const getWatchlist = async () => {
  try {
    const res = await api.get('/users/watchlist/');
    saveToOfflineCache('watchlist', res.data);
    return res;
  } catch (e) {
    if (e?.code === 'ERR_CANCELED' || e?.message === 'Request aborted') return { data: [] };
    throw e;
  }
};
export const toggleWatchlist = (movie_id)              => api.post('/users/watchlist/', { movie_id });
export const getHistory      = ()                      => api.get('/users/history/');
export const getWatchStats   = ()                      => api.get('/users/stats/');
export const getLoginHistory = ()                      => api.get('/users/login-history/');
export const changePassword  = (data)                  => api.post('/users/change-password/', data);
export const deleteAccount   = ()                      => api.delete('/users/delete/');
export const addHistory      = (movie_id, rating=null) => api.post('/users/history/', { movie_id, rating });

// ── Admin API ─────────────────────────────────────────────────
export const adminGetStats     = ()          => api.get('/users/admin/stats/');
export const adminGetUsers     = ()          => api.get('/users/admin/users/');
export const adminBanUser      = (id)        => api.post(`/users/admin/users/${id}/ban/`);
export const adminDeleteUser   = (id)        => api.delete(`/users/admin/users/${id}/delete/`);
export const adminGetActivity  = ()          => api.get('/users/admin/activity/');
export const adminGetLoginLogs = ()          => api.get('/users/admin/login-logs/');

// ── Movies — via Django backend proxy (avoids ISP blocks on TMDB) ───
export const getTrending   = (sig)         => api.get('/movies/trending/', sig ? { signal: sig } : {}).then(r => ({ data: r.data, error: null })).catch(() => ({ data: [], error: 'network' }));
export const getTopRated   = ()            => api.get('/movies/top-rated/').then(r => ({ data: r.data, error: null })).catch(() => ({ data: [], error: 'network' }));
export const getGenres     = ()            => api.get('/movies/genres/').then(r => ({ data: r.data, error: null })).catch(() => ({ data: [], error: 'network' }));
export const getByGenre    = (id)          => api.get(`/movies/genre/${id}/`).then(r => ({ data: r.data, error: null })).catch(() => ({ data: [], error: 'network' }));
export const getSimilar    = (id)          => api.get(`/movies/${id}/similar/`).then(r => ({ data: r.data, error: null })).catch(() => ({ data: [], error: 'network' }));
export const getMoodMovies = (mood)        => api.get('/movies/mood/', { params: { mood } }).then(r => ({ data: r.data, error: null })).catch(() => ({ data: [], error: 'network' }));
export const searchMovies  = async (q, sig) => {
  const res = await api.get('/movies/search/', { params: { q }, ...(sig ? { signal: sig } : {}) });
  if (res.data?.length) saveToOfflineCache(`search_${q}`, res.data);
  return { data: res.data, error: null };
};
export const getMovieDetail = async (id, sig) => {
  const key = `detail_${id}`;
  if (memCache[key] && Date.now() - memCache[key].t < TTL) return { data: memCache[key].d };
  try {
    const res = await api.get(`/movies/${id}/`, { ...(sig ? { signal: sig } : {}) });
    memCache[key] = { d: res.data, t: Date.now() };
    return { data: res.data };
  } catch { return { data: null }; }
};
export const surpriseMe = async () => {
  try {
    const res = await api.get('/movies/surprise/');
    return { data: res.data };
  } catch { return { data: null }; }
};
export const chatbotSearch     = (q, sig)    => searchMovies(q, sig);
export const aiChat            = (message, history=[]) => api.post('/movies/ai-chat/', { message, history });
export const getUpcoming       = ()          => api.get('/movies/upcoming/').then(r => ({ data: r.data, error: null })).catch(() => ({ data: [], error: 'network' }));
export const getNowPlaying     = ()          => api.get('/movies/now-playing/').then(r => ({ data: r.data, error: null })).catch(() => ({ data: [], error: 'network' }));
export const getHiddenGems     = (genre = null, lang = null) => {
  const params = { 'vote_average.gte': 7.0, 'vote_count.gte': 500, 'popularity.lte': 30, sort_by: 'vote_average.desc' };
  if (genre) params.with_genres = genre;
  if (lang)  params.with_original_language = lang;
  return api.get('/movies/discover/', { params }).then(r => ({ data: r.data, error: null })).catch(() => ({ data: [], error: 'network' }));
};
export const getFestivalMovies = (theme)     => {
  const map = { christmas: 10751, halloween: 27, diwali: 18, eid: 10749, newyear: 35 };
  return api.get(`/movies/genre/${map[theme] || 35}/`).then(r => ({ data: r.data, error: null })).catch(() => ({ data: [], error: 'network' }));
};
export const searchPerson    = (name, sig) => api.get('/movies/search-person/', { params: { q: name }, ...(sig ? { signal: sig } : {}) }).then(r => ({ data: r.data, error: null })).catch(() => ({ data: [], error: 'network' }));
export const getPersonMovies = (id, sig)   => api.get(`/movies/person/${id}/movies/`, { ...(sig ? { signal: sig } : {}) }).then(r => ({ data: r.data, error: null })).catch(() => ({ data: [], error: 'network' }));

// ── Recommendations (backend) ─────────────────────────────────
export const getPersonalized = async () => {
  try {
    const res = await api.get('/recommendations/personalized/');
    if (res.data?.length) saveToOfflineCache('personalized', res.data);
    return res;
  } catch (e) {
    if (e?.code === 'ERR_CANCELED' || e?.message === 'Request aborted') return { data: [] };
    const cached = (await import('../hooks/useNetworkStatus')).getFromOfflineCache('personalized');
    return { data: cached || [] };
  }
};

export default api;
