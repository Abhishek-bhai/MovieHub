import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { StarIcon } from './icons';
import { motion } from 'framer-motion';
import { getPosterUrl, getRatingColor, formatDate } from '../utils';
import { toggleWatchlist } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function MovieCard({ movie, inWatchlist = false }) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(inWatchlist);
  const [hovering, setHovering] = useState(false);

  const handleWatchlist = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login first!'); return; }
    try {
      const res = await toggleWatchlist(movie.id);
      setSaved(res.data.status === 'added');
      toast.success(res.data.status === 'added' ? 'Added to watchlist!' : 'Removed!');
    } catch {
      toast.error('Something went wrong');
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.04, y: -4 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="relative group cursor-pointer flex-shrink-0"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <Link to={`/movie/${movie.id}`}>
        <div className="relative overflow-hidden rounded-xl"
          style={{ boxShadow: hovering ? '0 20px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)' : '0 4px 15px rgba(0,0,0,0.4)' }}
        >
          <img
            src={getPosterUrl(movie.poster_path)}
            alt={movie.title}
            className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Info on hover */}
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <h3 className="text-white font-bold text-xs line-clamp-2 mb-1">{movie.title}</h3>
            <div className="flex items-center justify-between">
              <span className={`flex items-center gap-1 text-xs font-bold ${getRatingColor(movie.vote_average)}`}>
                <StarIcon size={10} className={getRatingColor(movie.vote_average)} filled />
              </span>
              <span className="text-gray-400 text-xs">{formatDate(movie.release_date)}</span>
            </div>
          </div>

          {/* Rating Badge - always visible */}
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
            style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
              <StarIcon size={9} className="text-yellow-400" filled />
            <span className="text-white">{movie.vote_average?.toFixed(1)}</span>
          </div>
        </div>
      </Link>

      {/* Watchlist Button */}
      <button onClick={handleWatchlist}
        className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
        style={{
          background: saved ? 'rgba(34,197,94,0.9)' : 'rgba(229,9,20,0.9)',
          backdropFilter: 'blur(8px)',
          boxShadow: saved ? '0 0 12px rgba(34,197,94,0.5)' : '0 0 12px rgba(229,9,20,0.5)',
        }}
      >
        {saved
          ? <Check size={13} className="text-white" strokeWidth={3} />
          : <Plus size={13} className="text-white" strokeWidth={3} />
        }
      </button>
    </motion.div>
  );
}
