import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Mic, MicOff, MessageCircle } from 'lucide-react';
import { chatbotSearch, getMoodMovies } from '../api';
import { Link } from 'react-router-dom';
import { getPosterUrl } from '../utils';
import {
  BrainIcon, SmileIcon, FrownIcon, ZapIcon, AlertTriangleIcon,
  HeartIcon, StarFillIcon, TrendingUpIcon, SparklesIcon
} from './icons';

const detectMood = (text) => {
  const t = text.toLowerCase();
  if (/happy|joy|fun|laugh|comedy|funny|cheer/.test(t)) return 'happy';
  if (/sad|cry|depress|emotional|drama/.test(t)) return 'sad';
  if (/action|fight|thrill|excit|adventure|hero/.test(t)) return 'excited';
  if (/scary|horror|fear|ghost|dark/.test(t)) return 'scared';
  if (/love|romance|romantic|date|sweet/.test(t)) return 'romantic';
  if (/suspense|mystery|thriller|crime/.test(t)) return 'thriller';
  return null;
};

const explainMovie = (movie) => {
  const rating = movie.vote_average || 0;
  const year = movie.release_date?.split('-')[0] || '';
  const reasons = [];
  if (rating >= 8) reasons.push({ icon: StarFillIcon, text: 'Critically acclaimed', color: '#facc15' });
  else if (rating >= 7) reasons.push({ icon: StarFillIcon, text: 'Highly rated', color: '#facc15' });
  if (movie.vote_count > 5000) reasons.push({ icon: TrendingUpIcon, text: 'Loved by millions', color: '#f97316' });
  if (year >= 2020) reasons.push({ icon: SparklesIcon, text: 'Recent release', color: '#60a5fa' });
  reasons.push({ icon: BrainIcon, text: 'Matches your taste', color: '#a78bfa' });
  return reasons;
};

const QUICK_PROMPTS = [
  { text: 'Something funny',   icon: SmileIcon,         color: '#facc15' },
  { text: 'Scary movie',       icon: AlertTriangleIcon, color: '#a78bfa' },
  { text: 'Romantic film',     icon: HeartIcon,         color: '#f472b6' },
  { text: 'Action packed',     icon: ZapIcon,           color: '#f97316' },
  { text: 'Like Avengers',     icon: SparklesIcon,      color: '#60a5fa' },
  { text: 'Emotional drama',   icon: FrownIcon,         color: '#60a5fa' },
];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    { type: 'bot', text: 'Hi! I\'m your CineAI assistant!\n\nTry:\n• "Something funny"\n• "Movies like Avengers"\n• "Play something scary"' }
  ]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState('en');
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
      recognition.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        setQuery(transcript);
        setListening(false);
        handleSend(transcript);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
    }
  }, [lang]);

  const startListening = () => {
    if (recognitionRef.current) {
      setListening(true);
      recognitionRef.current.start();
    } else {
      setMessages(prev => [...prev, { type: 'bot', text: 'Voice not supported. Try Chrome!' }]);
    }
  };

  const handleSend = async (text) => {
    const userMsg = text || query;
    if (!userMsg.trim()) return;
    setMessages(prev => [...prev, { type: 'user', text: userMsg }]);
    setQuery('');
    setLoading(true);

    try {
      const mood = detectMood(userMsg);
      if (mood) {
        const res = await getMoodMovies(mood);
        const results = (res.data || []).slice(0, 4);
        setMessages(prev => [...prev, {
          type: 'bot',
          text: `Based on your mood (${mood}), here are some movies:`,
          results,
          explanations: results.map(m => explainMovie(m))
        }]);
      } else {
        let keywords = userMsg.toLowerCase();
        ['suggest movies like', 'movies like', 'similar to', 'recommend', 'play something', 'show me', 'find'].forEach(p => {
          keywords = keywords.replace(p, '').trim();
        });
        const res = await chatbotSearch(keywords);
        const results = (res.data?.results || []).slice(0, 4);
        setMessages(prev => [...prev, {
          type: 'bot',
          text: `Here are movies for "${keywords}":`,
          results,
          explanations: results.map(m => explainMovie(m))
        }]);
      }
    } catch {
      setMessages(prev => [...prev, { type: 'bot', text: 'Something went wrong, try again!' }]);
    }
    setLoading(false);
  };

  return (
    <>
      <button onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition hover:scale-110 active:scale-95"
        style={{ background: 'linear-gradient(135deg,#E50914,#b20710)', boxShadow: '0 0 25px rgba(229,9,20,0.5)' }}>
        {open ? <X size={20} className="text-white" strokeWidth={2.5} /> : <MessageCircle size={20} className="text-white" strokeWidth={2.5} />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-50 rounded-2xl shadow-2xl overflow-hidden"
            style={{ width: '360px', background: 'rgba(18,18,18,0.98)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(20px)' }}>

            {/* Header */}
            <div className="px-4 py-3 flex items-center justify-between"
              style={{ background: 'linear-gradient(135deg,#E50914,#b20710)' }}>
              <div className="flex items-center gap-2">
                <BrainIcon size={18} className="text-white" />
                <span className="font-bold text-white text-sm">CineAI Assistant</span>
              </div>
              <button onClick={() => setLang(l => l === 'en' ? 'hi' : 'en')}
                className="text-white/80 text-xs bg-white/20 px-2 py-1 rounded-full hover:bg-white/30 transition">
                {lang === 'en' ? '🇮🇳' : '🇬🇧'}
              </button>
            </div>

            {/* Messages */}
            <div className="h-72 overflow-y-auto p-3 flex flex-col gap-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[90%] rounded-xl px-3 py-2 text-xs ${msg.type === 'user' ? 'bg-netflix-red text-white' : 'bg-zinc-800 text-gray-200'}`}>
                    <p className="whitespace-pre-line">{msg.text}</p>
                    {msg.results?.length > 0 && (
                      <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
                        {msg.results.map((m, idx) => (
                          <div key={m.id} className="flex-shrink-0">
                            <Link to={`/movie/${m.id}`} onClick={() => setOpen(false)}>
                              <img src={getPosterUrl(m.poster_path)} alt={m.title}
                                className="w-14 h-20 object-cover rounded-lg hover:opacity-80 transition" />
                            </Link>
                            {msg.explanations?.[idx]?.[0] && (
                              <div className="mt-1 flex items-center gap-1">
                                {(() => {
                                  const Icon = msg.explanations[idx][0].icon;
                                  return <Icon size={8} style={{ color: msg.explanations[idx][0].color }} />;
                                })()}
                                <p className="text-gray-500 text-xs truncate w-12" title={msg.explanations[idx][0].text}>
                                  {msg.explanations[idx][0].text}
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-zinc-800 rounded-xl px-3 py-2 text-xs text-gray-400 flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-netflix-red rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-netflix-red rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-netflix-red rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    Thinking...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts */}
            <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
              {QUICK_PROMPTS.map(({ text, icon: Icon, color }) => (
                <button key={text} onClick={() => handleSend(text)}
                  className="flex-shrink-0 flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition hover:scale-105"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: '#9ca3af' }}>
                  <Icon size={11} style={{ color }} />
                  {text}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 border-t flex gap-2" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask for movies..."
                className="flex-1 bg-zinc-800 text-white text-xs px-3 py-2 rounded-full focus:outline-none focus:ring-1 focus:ring-netflix-red" />
              <button onClick={startListening}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition ${listening ? 'bg-red-500 animate-pulse' : 'bg-zinc-700 hover:bg-zinc-600'}`}>
                {listening ? <MicOff size={13} className="text-white" strokeWidth={2.5} /> : <Mic size={13} className="text-white" strokeWidth={2.5} />}
              </button>
              <button onClick={() => handleSend()}
                className="w-8 h-8 rounded-full flex items-center justify-center transition hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#E50914,#b20710)' }}>
                <Send size={13} className="text-white" strokeWidth={2.5} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
