import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';

export default function MovieRow({ title, movies = [], loading = false }) {
  const rowRef = useRef(null);

  const scroll = (dir) => {
    if (rowRef.current) {
      rowRef.current.scrollBy({ left: dir === 'left' ? -600 : 600, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="mb-10">
        {title && <div className="h-6 w-48 bg-zinc-800 rounded-lg animate-pulse mb-4" />}
        <div className="flex gap-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="w-40 h-64 bg-zinc-800/60 rounded-xl animate-pulse flex-shrink-0"
              style={{ animationDelay: `${i * 100}ms` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!movies.length && !loading) return null;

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
          {movies.map((movie) => (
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
