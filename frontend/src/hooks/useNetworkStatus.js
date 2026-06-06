import { useEffect, useState, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';

// ── Offline Cache Helpers ─────────────────────────────────────
const CACHE_KEY = 'moviehub_offline_cache';

export function saveToOfflineCache(key, data) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    cache[key] = { data, savedAt: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {}
}

export function getFromOfflineCache(key) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    return cache[key]?.data ?? null;
  } catch { return null; }
}

export function getCacheTimestamp(key) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    return cache[key]?.savedAt ?? null;
  } catch { return null; }
}

// ── Hook ──────────────────────────────────────────────────────
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const wasOfflineRef = useRef(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (wasOfflineRef.current) {
        toast.dismiss('network-offline');
        toast.success('Connection restored! Reloading…', {
          id: 'network-restored',
          duration: 3000,
          style: { background: '#0f0f0f', color: '#fff', border: '1px solid #22c55e' },
          iconTheme: { primary: '#22c55e', secondary: '#0f0f0f' },
        });
        setTimeout(() => window.location.reload(), 1500);
      }
      wasOfflineRef.current = false;
    };

    const handleOffline = () => {
      setIsOnline(false);
      wasOfflineRef.current = true;
      toast.dismiss('network-restored');
      toast.error('No internet connection', {
        id: 'network-offline',
        duration: Infinity,
        style: { background: '#0f0f0f', color: '#fff', border: '1px solid #ef4444' },
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const retry = useCallback(() => window.location.reload(), []);

  return { isOnline, retry };
}
