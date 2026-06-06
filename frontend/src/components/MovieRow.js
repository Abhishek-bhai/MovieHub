import { useRef, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';
import { SkeletonMovieRow, SlowNetworkCard } from './NetworkErrorSystem';

// Inline fallback cards shown when API fails
function FallbackCards({ count = 6 }) {
  return (
    <div className="flex gap-3 overflow-hidden mb-10">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="w-40 flex-shrink-0">
          <div className="w-40 h-64 rounded-xl flex flex-col items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg,#1a1a1a,#111)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="3" width="20" height="14" rx="2" stroke="#374151" strokeWidth="1.6"/>
              <path d="M8 21h8M12 17v4" stroke="#374151" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
            <span className="text-gray-700 text-xs">Unavailable</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function MovieRow({ title, movies = [], loading = false, error = null }) {
  const rowRef = useRef(null);
  const [isSlowNetwork, setIsSlowNetwork] = useState(false);

  // After 12s of loading, surface the slow-network card (request continues in background)
  useEffect(() => {
    if (!loading) { setIsSlowNetwork(false); return; }
    const t = setTimeout(() => setIsSlowNetwork(true), 12000);
    return () => clearTimeout(t);
  }, [loading]);

  const scroll = (dir) => {
    if (rowRef.current) {
      rowRef.current.scrollBy({ left: dir === 'left' ? -600 : 600, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div>
        {isSlowNetwork && <SlowNetworkCard onRetry={() => window.location.reload()} />}
        <SkeletonMovieRow title={!!title} />
      </div>
    );
  }

  // API returned an error — show professional fallback instead of blank space
  if (error) {
    return (
      <div className="mb-10">
        {title && <h2 className="text-white font-bold text-lg mb-4 px-1">{title}</h2>}
        <FallbackCards />
        <p className="text-gray-600 text-xs mt-2 px-1">
          Could not load movies · <button onClick={() => window.location.reload()} className="text-gray-500 underline hover:text-gray-400">Retry</button>
        </p>
      </div>
    );
  }

  // Filter out any null/undefined entries that could cause blank cards
  const validMovies = movies.filter((m) => m?.id);
  if (!validMovies.length) return null;

  return (
    <div className="mb-10 group/row">
      {title && (
        <h2 className="text-white font-bold text-lg mb-4 px-1 flex items-center gap-2">
          {title}
        </h2>
      )}
      <div className="relative">
        {/* Left Arrow */}
        <button onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 z-10 w-12 flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity duration-200 rounded-l-xl"
          style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.85) 0%, transparent 100%)' }}
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)' }}
          >
            <ChevronLeft size={16} className="text-white" strokeWidth={2.5} />
          </div>
        </button>

        <div ref={rowRef} className="flex gap-3 overflow-x-auto pb-2"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {validMovies.map((movie) => (
            <div key={movie.id} className="w-40 flex-shrink-0">
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        <button onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 z-10 w-12 flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity duration-200 rounded-r-xl"
          style={{ background: 'linear-gradient(270deg, rgba(0,0,0,0.85) 0%, transparent 100%)' }}
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)' }}
          >
            <ChevronRight size={16} className="text-white" strokeWidth={2.5} />
          </div>
        </button>
      </div>
    </div>
  );
}
