import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarIcon } from './icons';
import { X } from 'lucide-react';

const UpcomingIcon = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
    <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16.5 3.5L19 6M7.5 3.5L5 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const GemIcon = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M6 3h12l4 6-10 12L2 9l4-6z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M2 9h20M6 3l3 6m6-6l-3 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const PlannerIcon = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.6" fill="none" />
    <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M8 14h4M8 17h8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const CompareIcon = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="2" y="4" width="9" height="16" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <rect x="13" y="4" width="9" height="16" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M11 12h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const SIDEBAR_ITEMS = [
  {
    to: '/upcoming',
    icon: UpcomingIcon,
    label: 'Upcoming Movies',
    desc: 'New releases & drops',
    color: '#E50914',
    bg: 'rgba(229,9,20,0.12)',
    border: 'rgba(229,9,20,0.25)',
  },
  {
    to: '/upcoming',
    icon: CalendarIcon,
    label: 'Movie Calendar',
    desc: 'Release dates & reminders',
    color: '#f97316',
    bg: 'rgba(249,115,22,0.12)',
    border: 'rgba(249,115,22,0.25)',
  },
  {
    to: '/hidden-gems',
    icon: GemIcon,
    label: 'Hidden Gems 💎',
    desc: 'Underrated masterpieces',
    color: '#facc15',
    bg: 'rgba(250,204,21,0.12)',
    border: 'rgba(250,204,21,0.25)',
  },
  {
    to: '/weekend-planner',
    icon: PlannerIcon,
    label: 'Weekend Planner',
    desc: 'AI binge plan for you',
    color: '#22c55e',
    bg: 'rgba(34,197,94,0.12)',
    border: 'rgba(34,197,94,0.25)',
  },
  {
    to: '/compare',
    icon: CompareIcon,
    label: 'Compare Movies',
    desc: 'Side-by-side AI compare',
    color: '#818cf8',
    bg: 'rgba(129,140,248,0.12)',
    border: 'rgba(129,140,248,0.25)',
  },
];

export default function FeatureSidebar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <>
      {/* Toggle Tab */}
      <motion.button
        onClick={() => setOpen(o => !o)}
        whileHover={{ x: open ? 0 : 4 }}
        className="fixed left-0 z-40 flex flex-col items-center justify-center py-5 px-2 rounded-r-2xl"
        style={{
          top: 'calc(50vh + 32px)',
          transform: 'translateY(-50%)',
          background: 'linear-gradient(180deg,#E50914,#b20710)',
          boxShadow: '4px 0 24px rgba(229,9,20,0.45)',
        }}
      >
        <span className="text-white text-[10px] font-black tracking-widest select-none" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', transform: 'rotate(180deg)' }}>
          {open ? '✕ CLOSE' : '✦ EXPLORE'}
        </span>
      </motion.button>

      {/* Backdrop */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          />
        )}
      </AnimatePresence>

      {/* Sidebar Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: '-100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed left-0 top-0 h-full z-50 flex flex-col"
            style={{
              width: 300,
              background: 'rgba(10,10,10,0.98)',
              borderRight: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '8px 0 40px rgba(0,0,0,0.8)',
              backdropFilter: 'blur(24px)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 flex-shrink-0"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg,#E50914,#b20710)' }}>
                  <span className="text-white text-sm font-black">✦</span>
                </div>
                <div>
                  <p className="text-white font-black text-sm">Explore Features</p>
                  <p className="text-gray-500 text-[10px]">Premium tools for movie lovers</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 transition text-gray-500 hover:text-white">
                <X size={14} />
              </button>
            </div>

            {/* Nav Items */}
            <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-2"
              style={{ scrollbarWidth: 'none' }}>
              {SIDEBAR_ITEMS.map(({ to, icon: Icon, label, desc, color, bg, border }) => {
                const active = location.pathname === to;
                return (
                  <Link key={label} to={to} onClick={() => setOpen(false)}>
                    <motion.div
                      whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }}
                      className="flex items-center gap-3 p-3 rounded-2xl transition-all cursor-pointer"
                      style={{
                        background: active ? bg : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${active ? border : 'rgba(255,255,255,0.06)'}`,
                      }}
                    >
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: bg, border: `1px solid ${border}` }}>
                        <Icon size={18} style={{ color }} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-white font-semibold text-sm leading-none mb-0.5">{label}</p>
                        <p className="text-gray-500 text-[11px]">{desc}</p>
                      </div>
                      {active && (
                        <div className="w-1.5 h-1.5 rounded-full ml-auto flex-shrink-0" style={{ background: color }} />
                      )}
                    </motion.div>
                  </Link>
                );
              })}
            </nav>

            {/* Footer */}
            <div className="px-5 py-4 flex-shrink-0"
              style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
              <p className="text-gray-600 text-[10px] text-center">MovieHub · Premium Features</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
