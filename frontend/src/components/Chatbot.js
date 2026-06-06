import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Mic, MicOff, Minimize2, Maximize2, Sparkles, Brain } from 'lucide-react';
import { aiChat } from '../api';
import { Link } from 'react-router-dom';
import { getPosterUrl } from '../utils';
import { useAuth } from '../context/AuthContext';

const QUICK_CHIPS = [
  { label: '😂 Comedy',        msg: 'Best comedy movies' },
  { label: '🎬 Action',        msg: 'Top action movies' },
  { label: '💔 Emotional',     msg: 'Emotional drama movies' },
  { label: '🎲 Surprise Me',   msg: 'Surprise me' },
  { label: '👨‍👩‍👧 Family Night',  msg: 'Family movies for tonight' },
  { label: '🔥 Trending',      msg: 'What is trending now' },
  { label: '💑 Date Night',    msg: 'Romantic couple movies' },
  { label: '😱 Thriller',      msg: 'Best thriller movies' },
  { label: '🚀 Sci-Fi',        msg: 'Mind bending sci-fi movies' },
  { label: '💪 Motivation',    msg: 'Motivational inspiring movies' },
];

const MOOD_COLORS = {
  happy: '#facc15', sad: '#60a5fa', romantic: '#f472b6',
  stressed: '#a78bfa', bored: '#f97316', lonely: '#34d399',
  thriller: '#94a3b8', action: '#ef4444', comedy: '#facc15',
  horror: '#8b5cf6', motivation: '#f97316', relaxing: '#22c55e',
  breakup: '#f472b6', family: '#34d399',
};

function RobotAvatar({ size = 28, pulse = false }) {
  return (
    <div className={`relative ${pulse ? 'animate-pulse' : ''}`}>
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <defs>
          <radialGradient id="av-eye2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff6b6b" />
            <stop offset="100%" stopColor="#E50914" />
          </radialGradient>
          <linearGradient id="av-body" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1a1a2e" />
            <stop offset="100%" stopColor="#0d0d1a" />
          </linearGradient>
        </defs>
        <line x1="18" y1="2" x2="18" y2="7" stroke="#E50914" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="18" cy="1.5" r="1.8" fill="#E50914" />
        <rect x="4" y="8" width="28" height="20" rx="6" fill="url(#av-body)" stroke="#E50914" strokeWidth="1.2" />
        <circle cx="12" cy="17" r="3.8" fill="#111" stroke="#E50914" strokeWidth="0.8" />
        <circle cx="12" cy="17" r="2" fill="url(#av-eye2)" />
        <circle cx="13" cy="16" r="0.6" fill="white" opacity="0.9" />
        <circle cx="24" cy="17" r="3.8" fill="#111" stroke="#E50914" strokeWidth="0.8" />
        <circle cx="24" cy="17" r="2" fill="url(#av-eye2)" />
        <circle cx="25" cy="16" r="0.6" fill="white" opacity="0.9" />
        <path d="M12 24 Q18 27.5 24 24" stroke="#E50914" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <rect x="1" y="14" width="3" height="7" rx="1.5" fill="#E50914" opacity="0.6" />
        <rect x="32" y="14" width="3" height="7" rx="1.5" fill="#E50914" opacity="0.6" />
      </svg>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3">
      {[0, 150, 300].map(d => (
        <span key={d} className="w-2 h-2 rounded-full bg-red-500 animate-bounce"
          style={{ animationDelay: `${d}ms` }} />
      ))}
      <span className="text-gray-500 text-[10px] ml-1">thinking...</span>
    </div>
  );
}

function MovieCard({ movie, onClose }) {
  const rating = movie.vote_average?.toFixed(1);
  const year = movie.release_date?.split('-')[0];
  return (
    <Link to={`/movie/${movie.id}`} onClick={onClose} className="flex-shrink-0 group relative w-[72px]">
      <div className="relative overflow-hidden rounded-xl" style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.5)' }}>
        <img
          src={getPosterUrl(movie.poster_path)}
          alt={movie.title}
          className="w-[72px] h-[108px] object-cover transition-transform duration-300 group-hover:scale-110"
          onError={(e) => { e.target.style.display = 'none'; }}
        />
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-1.5"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)' }}>
          <p className="text-white text-[9px] font-bold leading-tight line-clamp-2">{movie.title}</p>
          {rating && <p className="text-yellow-400 text-[8px] mt-0.5">⭐ {rating}</p>}
        </div>
        {rating && (
          <div className="absolute top-1 right-1 px-1 py-0.5 rounded text-[8px] font-bold text-white"
            style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}>
            ⭐{rating}
          </div>
        )}
      </div>
      <p className="text-gray-400 text-[9px] mt-1 text-center leading-tight line-clamp-1">{movie.title}</p>
      {year && <p className="text-gray-600 text-[8px] text-center">{year}</p>}
    </Link>
  );
}

function MessageBubble({ msg, onClose, onSuggestion }) {
  const isBot = msg.type === 'bot';
  const moodColor = msg.mood ? MOOD_COLORS[msg.mood] : null;

  const renderText = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, li) => (
      <span key={li}>
        {line.split('**').map((part, i) =>
          i % 2 === 1
            ? <strong key={i} className="text-white font-semibold">{part}</strong>
            : part.split('*').map((p, j) =>
                j % 2 === 1
                  ? <em key={j} className="not-italic font-medium" style={{ color: moodColor || '#fca5a5' }}>{p}</em>
                  : p
              )
        )}
        {li < text.split('\n').length - 1 && <br />}
      </span>
    ));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.2 }}
      className={`flex gap-2 ${isBot ? 'justify-start' : 'justify-end'}`}
    >
      {isBot && (
        <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center mt-1"
          style={{ background: 'rgba(229,9,20,0.15)', border: '1px solid rgba(229,9,20,0.3)' }}>
          <RobotAvatar size={20} />
        </div>
      )}

      <div className="max-w-[84%] flex flex-col gap-2">
        {/* Text bubble */}
        <div className="rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed"
          style={isBot
            ? { background: 'linear-gradient(135deg,rgba(255,255,255,0.07),rgba(255,255,255,0.04))', border: '1px solid rgba(255,255,255,0.09)', color: '#e5e7eb' }
            : { background: 'linear-gradient(135deg,#E50914,#b20710)', color: '#fff', borderRadius: '18px 18px 4px 18px' }
          }>
          {renderText(msg.text)}
        </div>

        {/* Movie cards */}
        {msg.movies?.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
            {msg.movies.filter(m => m?.id).map(m => (
              <MovieCard key={m.id} movie={m} onClose={onClose} />
            ))}
          </div>
        )}

        {/* Reason pill */}
        {msg.reason && (
          <div className="flex items-start gap-1.5 px-2.5 py-1.5 rounded-xl text-[10px]"
            style={{ background: moodColor ? `${moodColor}15` : 'rgba(229,9,20,0.08)', border: `1px solid ${moodColor ? moodColor + '30' : 'rgba(229,9,20,0.15)'}`, color: moodColor || '#fca5a5' }}>
            <span>💡</span>
            <span>{msg.reason}</span>
          </div>
        )}

        {/* Follow-up */}
        {msg.followUp && (
          <p className="text-[10px] text-gray-500 px-1 italic">{msg.followUp}</p>
        )}

        {/* Suggestion chips */}
        {msg.suggestions?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {msg.suggestions.slice(0, 4).map(s => (
              <button key={s} onClick={() => onSuggestion(s)}
                className="text-[10px] px-2.5 py-1 rounded-full transition-all hover:scale-105 active:scale-95"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#9ca3af' }}>
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function Chatbot() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [unread, setUnread] = useState(0);
  const [messages, setMessages] = useState([{
    type: 'bot',
    text: `Hey${user ? `, ${user.username}` : ''}! 👋 I'm **MovieHub AI** — your personal movie companion!\n\nTell me your mood, a genre, or ask anything about movies 🎬`,
    movies: [],
    reason: null,
    followUp: 'What are you in the mood for today? 🎭',
    suggestions: ['😂 Comedy', '🎬 Action', '💔 Emotional', '🎲 Surprise Me'],
  }]);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const inputRef = useRef(null);
  const chatHistoryRef = useRef([]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (open && !minimized) {
      setUnread(0);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open, minimized]);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const r = new SR();
    r.continuous = false;
    r.interimResults = false;
    r.lang = 'en-IN';
    r.onresult = (e) => { setListening(false); handleSend(e.results[0][0].transcript); };
    r.onerror = r.onend = () => setListening(false);
    recognitionRef.current = r;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = useCallback(async (text) => {
    const msg = (text || query).trim();
    if (!msg || loading) return;

    setMessages(p => [...p, { type: 'user', text: msg }]);
    setQuery('');
    setLoading(true);

    // Keep last 6 messages as context
    chatHistoryRef.current = [...chatHistoryRef.current, { role: 'user', content: msg }].slice(-6);

    try {
      const res = await aiChat(msg, chatHistoryRef.current);
      const botMsg = { type: 'bot', ...res.data };
      setMessages(p => [...p, botMsg]);
      chatHistoryRef.current = [...chatHistoryRef.current, { role: 'assistant', content: res.data.text }].slice(-6);
      if (!open) setUnread(u => u + 1);
    } catch {
      setMessages(p => [...p, { type: 'bot', text: 'Oops! Something went wrong 😅 Try again!', movies: [], suggestions: ['Try again', '🎲 Surprise Me'] }]);
    }
    setLoading(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, loading, open]);

  const toggleListen = () => {
    if (!recognitionRef.current) {
      setMessages(p => [...p, { type: 'bot', text: 'Voice not supported here. Try Chrome! 🎤', movies: [] }]);
      return;
    }
    if (listening) { recognitionRef.current.stop(); setListening(false); }
    else { setListening(true); recognitionRef.current.start(); }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => { setOpen(o => !o); setMinimized(false); }}
        whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.93 }}
        className="fixed bottom-6 right-6 z-[9999] w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center"
        style={{
          background: 'linear-gradient(145deg,#1a0a0a,#0d0d0d,#1a0505)',
          border: '1px solid rgba(229,9,20,0.4)',
          boxShadow: open
            ? '0 0 0 2px rgba(229,9,20,0.5),0 0 30px rgba(229,9,20,0.45)'
            : '0 0 0 1px rgba(229,9,20,0.2),0 0 20px rgba(229,9,20,0.3)',
        }}>
        <AnimatePresence mode="wait">
          {open
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                <X size={20} className="text-white" strokeWidth={2.5} />
              </motion.div>
            : <motion.div key="bot" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                <RobotAvatar size={30} />
              </motion.div>
          }
        </AnimatePresence>
        {unread > 0 && !open && (
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
            style={{ background: '#E50914' }}>
            {unread}
          </div>
        )}
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed bottom-[84px] right-3 md:right-6 z-[9998] rounded-2xl overflow-hidden flex flex-col"
            style={{
              width: 'min(380px, calc(100vw - 24px))',
              height: minimized ? 'auto' : 'min(600px, calc(100vh - 120px))',
              background: 'rgba(10,10,14,0.98)',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 60px rgba(229,9,20,0.06)',
              backdropFilter: 'blur(24px)',
            }}>

            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,#1a0505,#0d0d0d)', borderBottom: '1px solid rgba(229,9,20,0.2)' }}>
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg,rgba(229,9,20,0.2),rgba(139,0,0,0.3))', border: '1px solid rgba(229,9,20,0.3)' }}>
                    <RobotAvatar size={24} />
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-black" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-white font-bold text-sm leading-none">MovieHub AI</p>
                    <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full"
                      style={{ background: 'rgba(229,9,20,0.2)', border: '1px solid rgba(229,9,20,0.3)' }}>
                      <Sparkles size={8} className="text-red-400" />
                      <span className="text-red-400 text-[8px] font-bold">AI</span>
                    </div>
                  </div>
                  <p className="text-green-400 text-[10px] mt-0.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse" />
                    Online · Movie Expert
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setMinimized(m => !m)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 transition text-gray-400 hover:text-white">
                  {minimized ? <Maximize2 size={13} /> : <Minimize2 size={13} />}
                </button>
                <button onClick={() => setOpen(false)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 transition text-gray-400 hover:text-white">
                  <X size={13} />
                </button>
              </div>
            </div>

            {!minimized && (
              <>
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-3.5 flex flex-col gap-3.5"
                  style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(229,9,20,0.2) transparent' }}>
                  {messages.map((msg, i) => (
                    <MessageBubble
                      key={i}
                      msg={msg}
                      onClose={() => setOpen(false)}
                      onSuggestion={(s) => handleSend(s)}
                    />
                  ))}
                  {loading && (
                    <div className="flex gap-2 items-start">
                      <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center"
                        style={{ background: 'rgba(229,9,20,0.15)', border: '1px solid rgba(229,9,20,0.3)' }}>
                        <RobotAvatar size={20} pulse />
                      </div>
                      <div className="rounded-2xl" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <TypingDots />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Chips */}
                <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto flex-shrink-0" style={{ scrollbarWidth: 'none' }}>
                  {QUICK_CHIPS.map(({ label, msg: m }) => (
                    <button key={label} onClick={() => handleSend(m)}
                      className="flex-shrink-0 text-[11px] px-3 py-1.5 rounded-full whitespace-nowrap transition-all hover:scale-105 active:scale-95"
                      style={{ background: 'rgba(229,9,20,0.08)', border: '1px solid rgba(229,9,20,0.18)', color: '#fca5a5' }}>
                      {label}
                    </button>
                  ))}
                </div>

                {/* Input */}
                <div className="p-3 flex-shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="flex items-center gap-2 rounded-2xl px-3 py-2.5 transition-all"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                    onFocus={() => {}} >
                    <Brain size={13} className="text-red-500 flex-shrink-0" />
                    <input
                      ref={inputRef}
                      type="text"
                      value={query}
                      onChange={e => setQuery(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && !loading && handleSend()}
                      placeholder="Ask me anything... mood, genre, movie name"
                      className="flex-1 bg-transparent text-white text-xs outline-none placeholder-gray-600"
                    />
                    <button onClick={toggleListen}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${listening ? 'animate-pulse' : 'hover:bg-white/10'}`}
                      style={listening ? { background: '#E50914' } : {}}>
                      {listening ? <MicOff size={12} className="text-white" /> : <Mic size={12} className="text-gray-400" />}
                    </button>
                    <button
                      onClick={() => !loading && handleSend()}
                      disabled={!query.trim() || loading}
                      className="w-7 h-7 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95 disabled:opacity-40 flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg,#E50914,#b20710)' }}>
                      <Send size={11} className="text-white" strokeWidth={2.5} />
                    </button>
                  </div>
                  <p className="text-center text-gray-700 text-[9px] mt-1.5">
                    MovieHub AI · Understands Hindi, English & Hinglish 🇮🇳
                  </p>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
