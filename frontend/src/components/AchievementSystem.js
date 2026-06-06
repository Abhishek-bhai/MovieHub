import { motion, AnimatePresence } from 'framer-motion';
import { useAchievements } from '../hooks/useFeatures';

// ── Badge Toast (floating unlock notification) ────────────────
export function BadgeToast() {
  const { newBadge } = useAchievements();
  return (
    <AnimatePresence>
      {newBadge && (
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 60, scale: 0.8 }}
          className="fixed bottom-28 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl"
          style={{ background: 'rgba(18,18,18,0.97)', border: '1px solid rgba(229,9,20,0.4)', boxShadow: '0 0 30px rgba(229,9,20,0.2)' }}>
          <span className="text-2xl">{newBadge.emoji}</span>
          <div>
            <p className="text-white font-bold text-xs">🏆 Badge Unlocked!</p>
            <p className="text-netflix-red text-xs font-semibold">{newBadge.label}</p>
            <p className="text-gray-500 text-[10px]">{newBadge.desc}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Full Badge Grid ───────────────────────────────────────────
export function AchievementGrid() {
  const { badges, stats } = useAchievements();
  const earned = badges.filter(b => b.earned).length;

  return (
    <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">🏆</span>
          <h3 className="text-white font-bold">Achievements</h3>
        </div>
        <span className="text-gray-500 text-xs">{earned}/{badges.length} unlocked</span>
      </div>

      {/* Progress bar */}
      <div className="w-full rounded-full h-1.5 mb-5" style={{ background: 'rgba(255,255,255,0.08)' }}>
        <motion.div initial={{ width: 0 }} animate={{ width: `${(earned / badges.length) * 100}%` }}
          transition={{ duration: 0.8 }}
          className="h-1.5 rounded-full" style={{ background: 'linear-gradient(90deg,#E50914,#f97316)' }} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {badges.map((badge) => (
          <motion.div key={badge.id} whileHover={{ scale: badge.earned ? 1.05 : 1 }}
            className="flex flex-col items-center gap-1.5 p-3 rounded-xl text-center transition-all"
            style={{
              background: badge.earned ? 'rgba(229,9,20,0.1)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${badge.earned ? 'rgba(229,9,20,0.3)' : 'rgba(255,255,255,0.06)'}`,
              opacity: badge.earned ? 1 : 0.4,
              filter: badge.earned ? 'none' : 'grayscale(1)',
            }}>
            <span className="text-2xl">{badge.emoji}</span>
            <p className="text-white text-[10px] font-bold leading-tight">{badge.label}</p>
            <p className="text-gray-500 text-[9px] leading-tight">{badge.desc}</p>
            {badge.earned && (
              <span className="text-[8px] px-1.5 py-0.5 rounded-full font-bold"
                style={{ background: 'rgba(229,9,20,0.2)', color: '#fca5a5' }}>Earned ✓</span>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
