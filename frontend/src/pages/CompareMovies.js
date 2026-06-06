import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { searchMovies, getMovieDetail } from '../api';
import { getPosterUrl } from '../utils';
import { StarFillIcon, FilmIcon } from '../components/icons';

const VsIcon = () => (
  <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-white text-sm flex-shrink-0"
    style={{ background: 'linear-gradient(135deg,#E50914,#b20710)', boxShadow: '0 0 20px rgba(229,9,20,0.4)' }}>
    VS
  </div>
);

function SearchBox({ label, onSelect, selected }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);

  const search = async (val) => {
    setQ(val);
    if (val.length < 2) { setResults([]); setOpen(false); return; }
    const res = await searchMovies(val);
    // searchMovies returns { data: [] } — array directly
    const data = Array.isArray(res.data) ? res.data : (res.data?.results || []);
    setResults(data.slice(0, 5));
    setOpen(true);
  };

  return (
    <div className="flex-1 relative">
      <p className="text-gray-400 text-xs font-medium mb-2">{label}</p>
      {selected ? (
        <div className="flex items-center gap-2 p-2 rounded-xl"
          style={{ background: 'rgba(229,9,20,0.1)', border: '1px solid rgba(229,9,20,0.3)' }}>
          {selected.poster_path && (
            <img src={getPosterUrl(selected.poster_path)} alt={selected.title} className="w-8 h-12 object-cover rounded-lg" />
          )}
          <p className="text-white text-xs font-semibold flex-1 line-clamp-2">{selected.title}</p>
          <button onClick={() => onSelect(null)} className="text-gray-500 hover:text-white text-xs px-1">✕</button>
        </div>
      ) : (
        <>
          <input value={q} onChange={e => search(e.target.value)}
            placeholder="Search movie..."
            className="w-full bg-zinc-800 text-white text-xs px-3 py-2.5 rounded-xl outline-none focus:ring-1 focus:ring-netflix-red placeholder-gray-600" />
          {open && results.length > 0 && (
            <div className="absolute top-full mt-1 left-0 right-0 z-20 rounded-xl overflow-hidden shadow-2xl"
              style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)' }}>
              {results.map(m => (
                <button key={m.id} onClick={() => { onSelect(m); setQ(''); setResults([]); setOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/5 transition text-left">
                  {m.poster_path && <img src={getPosterUrl(m.poster_path)} alt={m.title} className="w-6 h-9 object-cover rounded" />}
                  <div>
                    <p className="text-white text-xs font-medium">{m.title}</p>
                    <p className="text-gray-500 text-[10px]">{m.release_date?.split('-')[0]}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function StatRow({ label, a, b, higher = 'higher' }) {
  const aNum = parseFloat(a) || 0;
  const bNum = parseFloat(b) || 0;
  const aWins = higher === 'higher' ? aNum >= bNum : aNum <= bNum;
  const bWins = higher === 'higher' ? bNum >= aNum : bNum <= aNum;
  return (
    <div className="flex items-center gap-3 py-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <span className={`flex-1 text-right text-xs font-semibold ${aWins && aNum !== bNum ? 'text-green-400' : 'text-gray-400'}`}>{a || '—'}</span>
      <span className="text-gray-600 text-[10px] w-24 text-center flex-shrink-0">{label}</span>
      <span className={`flex-1 text-left text-xs font-semibold ${bWins && aNum !== bNum ? 'text-green-400' : 'text-gray-400'}`}>{b || '—'}</span>
    </div>
  );
}

export default function CompareMovies() {
  const [movieA, setMovieA] = useState(null);
  const [movieB, setMovieB] = useState(null);
  const [detailA, setDetailA] = useState(null);
  const [detailB, setDetailB] = useState(null);
  const [loading, setLoading] = useState(false);

  const compare = async () => {
    if (!movieA || !movieB) return;
    setLoading(true);
    const [a, b] = await Promise.all([getMovieDetail(movieA.id), getMovieDetail(movieB.id)]);
    setDetailA(a.data);
    setDetailB(b.data);
    setLoading(false);
  };

  const winner = detailA && detailB
    ? (detailA.vote_average >= detailB.vote_average ? detailA : detailB)
    : null;

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-20 px-4 md:px-8 pb-16 max-w-4xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-2xl font-black text-white mb-1">⚔️ AI Movie Comparison</h1>
        <p className="text-gray-500 text-sm">Can't decide? Compare two movies side by side</p>
      </motion.div>

      {/* Search Row */}
      <div className="flex items-end gap-4 mb-6">
        <SearchBox label="Movie A" onSelect={setMovieA} selected={movieA} />
        <VsIcon />
        <SearchBox label="Movie B" onSelect={setMovieB} selected={movieB} />
      </div>

      <button onClick={compare} disabled={!movieA || !movieB || loading}
        className="w-full py-3 rounded-xl font-bold text-white text-sm mb-8 transition hover:opacity-90 disabled:opacity-40"
        style={{ background: 'linear-gradient(135deg,#E50914,#b20710)' }}>
        {loading ? '⚔️ Comparing...' : '⚔️ Compare Now'}
      </button>

      {/* Results */}
      <AnimatePresence>
        {detailA && detailB && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

            {/* Posters */}
            <div className="flex gap-4 mb-6">
              {[detailA, detailB].map((m, i) => (
                <div key={m.id} className="flex-1 rounded-2xl overflow-hidden relative"
                  style={{ border: `1px solid ${winner?.id === m.id ? 'rgba(229,9,20,0.5)' : 'rgba(255,255,255,0.07)'}` }}>
                  {m.poster_path ? (
                    <img src={getPosterUrl(m.poster_path)} alt={m.title} className="w-full h-48 object-cover" />
                  ) : (
                    <div className="w-full h-48 bg-zinc-800 flex items-center justify-center">
                      <FilmIcon size={28} className="text-gray-600" />
                    </div>
                  )}
                  {winner?.id === m.id && (
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold"
                      style={{ background: '#E50914', color: '#fff' }}>🏆 Winner</div>
                  )}
                  <div className="p-3">
                    <p className="text-white font-bold text-xs line-clamp-2">{m.title}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <StarFillIcon size={9} className="text-yellow-400" />
                      <span className="text-yellow-400 text-[10px] font-bold">{m.vote_average?.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Stats Table */}
            <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <p className="text-white font-bold text-sm mb-3 text-center">Head to Head</p>
              <StatRow label="⭐ Rating"       a={detailA.vote_average?.toFixed(1)} b={detailB.vote_average?.toFixed(1)} />
              <StatRow label="🗳️ Votes"        a={detailA.vote_count?.toLocaleString()} b={detailB.vote_count?.toLocaleString()} />
              <StatRow label="📅 Year"         a={detailA.release_date?.split('-')[0]} b={detailB.release_date?.split('-')[0]} higher="higher" />
              <StatRow label="⏱️ Runtime (min)" a={detailA.runtime} b={detailB.runtime} higher="lower" />
              <StatRow label="💰 Budget ($M)"  a={detailA.budget ? (detailA.budget / 1e6).toFixed(0) : null} b={detailB.budget ? (detailB.budget / 1e6).toFixed(0) : null} />
              <StatRow label="💵 Revenue ($M)" a={detailA.revenue ? (detailA.revenue / 1e6).toFixed(0) : null} b={detailB.revenue ? (detailB.revenue / 1e6).toFixed(0) : null} />
              <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                <p className="text-gray-500 text-[10px] text-center">Green = better value · 🏆 = overall winner by rating</p>
              </div>
            </div>

            {/* Genres */}
            <div className="grid grid-cols-2 gap-4 mt-4">
              {[detailA, detailB].map(m => (
                <div key={m.id} className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <p className="text-gray-400 text-xs mb-2 font-medium">{m.title} — Genres</p>
                  <div className="flex flex-wrap gap-1">
                    {m.genres?.map(g => (
                      <span key={g.id} className="px-2 py-0.5 rounded-full text-[10px]"
                        style={{ background: 'rgba(229,9,20,0.1)', border: '1px solid rgba(229,9,20,0.2)', color: '#fca5a5' }}>
                        {g.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
