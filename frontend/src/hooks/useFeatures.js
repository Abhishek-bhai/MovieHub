import { useState, useEffect, useCallback } from 'react';

// ── Continue Watching ─────────────────────────────────────────
export function useContinueWatching() {
  const [list, setList] = useState(() => JSON.parse(localStorage.getItem('cw') || '[]'));

  const add = useCallback((movie, progress = 10) => {
    setList(prev => {
      const filtered = prev.filter(m => m.id !== movie.id);
      const updated = [{ ...movie, progress, updatedAt: Date.now() }, ...filtered].slice(0, 10);
      localStorage.setItem('cw', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const update = useCallback((id, progress) => {
    setList(prev => {
      const updated = prev.map(m => m.id === id ? { ...m, progress } : m);
      localStorage.setItem('cw', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const remove = useCallback((id) => {
    setList(prev => {
      const updated = prev.filter(m => m.id !== id);
      localStorage.setItem('cw', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return { list, add, update, remove };
}

// ── Mood Journal ──────────────────────────────────────────────
export function useMoodJournal() {
  const [entries, setEntries] = useState(() => JSON.parse(localStorage.getItem('moodJournal') || '[]'));

  const addEntry = useCallback((mood, movies = []) => {
    setEntries(prev => {
      const entry = { mood, movies, date: new Date().toISOString(), id: Date.now() };
      const updated = [entry, ...prev].slice(0, 30);
      localStorage.setItem('moodJournal', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return { entries, addEntry };
}

// ── Achievements ──────────────────────────────────────────────
const ALL_BADGES = [
  { id: 'first_watch',    label: 'First Watch',      emoji: '🎬', desc: 'Watched your first movie',         condition: (s) => s.watched >= 1 },
  { id: 'binge5',         label: 'Binge Starter',    emoji: '🍿', desc: 'Watched 5 movies',                 condition: (s) => s.watched >= 5 },
  { id: 'binge20',        label: 'Binge Master',     emoji: '🏆', desc: 'Watched 20 movies',                condition: (s) => s.watched >= 20 },
  { id: 'watchlist10',    label: 'Collector',        emoji: '📚', desc: '10 movies in watchlist',           condition: (s) => s.watchlist >= 10 },
  { id: 'mood_explorer',  label: 'Mood Explorer',    emoji: '🎭', desc: 'Used 3 different moods',           condition: (s) => s.moods >= 3 },
  { id: 'night_owl',      label: 'Night Owl',        emoji: '🦉', desc: 'Watched a movie after midnight',   condition: (s) => s.nightWatch },
  { id: 'weekend_binger', label: 'Weekend Binger',   emoji: '📅', desc: 'Watched 3 movies on a weekend',   condition: (s) => s.weekendWatch >= 3 },
  { id: 'reviewer',       label: 'Critic',           emoji: '✍️', desc: 'Wrote your first review',         condition: (s) => s.reviews >= 1 },
  { id: 'surprise_fan',   label: 'Adventurer',       emoji: '🎲', desc: 'Used Surprise Me 5 times',        condition: (s) => s.surprises >= 5 },
  { id: 'genre_master',   label: 'Genre Master',     emoji: '🌈', desc: 'Explored 5 different genres',     condition: (s) => s.genres >= 5 },
];

export function useAchievements() {
  const [stats, setStats] = useState(() => JSON.parse(localStorage.getItem('achStats') || '{"watched":0,"watchlist":0,"moods":0,"nightWatch":false,"weekendWatch":0,"reviews":0,"surprises":0,"genres":0}'));
  const [unlocked, setUnlocked] = useState(() => JSON.parse(localStorage.getItem('achUnlocked') || '[]'));
  const [newBadge, setNewBadge] = useState(null);

  const bump = useCallback((key, val = 1) => {
    setStats(prev => {
      const updated = { ...prev, [key]: typeof val === 'boolean' ? val : (prev[key] || 0) + val };
      localStorage.setItem('achStats', JSON.stringify(updated));

      // Check new unlocks
      ALL_BADGES.forEach(badge => {
        if (!prev[badge.id] && badge.condition(updated)) {
          setUnlocked(u => {
            if (u.includes(badge.id)) return u;
            const next = [...u, badge.id];
            localStorage.setItem('achUnlocked', JSON.stringify(next));
            setNewBadge(badge);
            setTimeout(() => setNewBadge(null), 4000);
            return next;
          });
        }
      });
      return updated;
    });
  }, []);

  const badges = ALL_BADGES.map(b => ({ ...b, earned: unlocked.includes(b.id) }));
  return { badges, bump, newBadge, stats };
}

// ── OTT Subscriptions ─────────────────────────────────────────
export function useSubscriptions() {
  const [subs, setSubs] = useState(() => JSON.parse(localStorage.getItem('ottSubs') || '[]'));

  const toggle = useCallback((platform) => {
    setSubs(prev => {
      const updated = prev.includes(platform) ? prev.filter(p => p !== platform) : [...prev, platform];
      localStorage.setItem('ottSubs', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return { subs, toggle };
}

// ── Family Safe Mode ──────────────────────────────────────────
export function useFamilySafe() {
  const [enabled, setEnabled] = useState(() => localStorage.getItem('familySafe') === 'true');

  const toggle = useCallback(() => {
    setEnabled(prev => {
      localStorage.setItem('familySafe', String(!prev));
      return !prev;
    });
  }, []);

  return { enabled, toggle };
}

// ── Favorite Actors/Directors ─────────────────────────────────
export function useFavorites() {
  const [actors, setActors] = useState(() => JSON.parse(localStorage.getItem('favActors') || '[]'));
  const [directors, setDirectors] = useState(() => JSON.parse(localStorage.getItem('favDirectors') || '[]'));

  const toggleActor = useCallback((name) => {
    setActors(prev => {
      const updated = prev.includes(name) ? prev.filter(a => a !== name) : [...prev, name];
      localStorage.setItem('favActors', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const toggleDirector = useCallback((name) => {
    setDirectors(prev => {
      const updated = prev.includes(name) ? prev.filter(d => d !== name) : [...prev, name];
      localStorage.setItem('favDirectors', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return { actors, directors, toggleActor, toggleDirector };
}
