import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../api';
import { Link } from 'react-router-dom';
import { UserIcon, FilmIcon } from '../components/icons';
import toast from 'react-hot-toast';

const GENRES = ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Thriller', 'Sci-Fi', 'Animation', 'Adventure', 'Documentary'];

export default function Profile() {
  const { user, loginUser } = useAuth();
  const [form, setForm] = useState({ username: user?.username || '', bio: user?.bio || '', favorite_genres: user?.favorite_genres || [] });
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-24 px-6 md:px-10 pb-16 max-w-2xl mx-auto">

      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'rgba(229,9,20,0.15)', border: '1px solid rgba(229,9,20,0.25)' }}>
          <UserIcon size={18} className="text-netflix-red" />
        </div>
        <h1 className="text-3xl font-black text-white">My Profile</h1>
      </div>

      {/* Profile Card */}
      <div className="rounded-2xl p-6 mb-6"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-white text-xl"
            style={{ background: 'linear-gradient(135deg,#E50914,#b20710)', boxShadow: '0 0 20px rgba(229,9,20,0.3)' }}>
            {user.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-white font-bold text-xl">{user.username}</h2>
            <p className="text-gray-500 text-sm">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="text-gray-500 text-xs font-medium mb-1.5 block uppercase tracking-wider">Username</label>
            <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full text-white px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-netflix-red"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }} />
          </div>
          <div>
            <label className="text-gray-500 text-xs font-medium mb-1.5 block uppercase tracking-wider">Bio</label>
            <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3}
              className="w-full text-white px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-netflix-red resize-none"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }} />
          </div>
        </div>
      </div>

      {/* Favorite Genres */}
      <div className="rounded-2xl p-6 mb-6"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="flex items-center gap-2 mb-4">
          <FilmIcon size={16} className="text-gray-400" />
          <h3 className="text-white font-bold">Favorite Genres</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {GENRES.map((g) => (
            <button key={g} onClick={() => toggleGenre(g)}
              className="px-4 py-2 rounded-xl text-sm font-medium transition"
              style={{
                background: form.favorite_genres.includes(g) ? 'rgba(229,9,20,0.2)' : 'rgba(255,255,255,0.06)',
                border: `1px solid ${form.favorite_genres.includes(g) ? 'rgba(229,9,20,0.4)' : 'rgba(255,255,255,0.08)'}`,
                color: form.favorite_genres.includes(g) ? '#E50914' : '#9ca3af',
              }}>
              {g}
            </button>
          ))}
        </div>
      </div>

      <button onClick={handleSave} disabled={loading}
        className="w-full text-white py-3 rounded-xl font-bold transition hover:opacity-90 disabled:opacity-50"
        style={{ background: 'linear-gradient(135deg,#E50914,#b20710)', boxShadow: '0 0 20px rgba(229,9,20,0.3)' }}>
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}
