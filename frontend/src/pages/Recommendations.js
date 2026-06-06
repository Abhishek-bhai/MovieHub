import { useEffect, useState } from 'react';
import { getPersonalized, getTrending } from '../api';
import { useAuth } from '../context/AuthContext';
import MovieRow from '../components/MovieRow';
import { Link } from 'react-router-dom';

export default function Recommendations() {
  const { user } = useAuth();
  const [personalized, setPersonalized] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const sig = controller.signal;
    const fetchData = async () => {
      const [t] = await Promise.all([getTrending(sig)]);
      setTrending(t?.data || []);
      if (user) {
        const p = await getPersonalized();
        setPersonalized(p?.data || []);
      }
      setLoading(false);
    };
    fetchData();
    return () => controller.abort();
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-netflix-dark flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Login to see your recommendations</h2>
          <Link to="/login" className="bg-netflix-red px-6 py-3 rounded font-bold text-white hover:bg-red-700 transition">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-netflix-dark pt-24 px-8">
      <h1 className="text-3xl font-black text-white mb-2">
        Recommended for <span className="text-netflix-red">{user.username}</span>
      </h1>
      <p className="text-gray-400 text-sm mb-8">Based on your watch history and preferences</p>

      <MovieRow title="Personalized For You" movies={personalized} loading={loading} />
      <MovieRow title="Trending Now" movies={trending} loading={loading} />
    </div>
  );
}
