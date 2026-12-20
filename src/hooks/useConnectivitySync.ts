import { useCallback, useEffect, useRef, useState } from 'react';

interface CachedRecord<T> {
  data: T;
  savedAt: string;
}

const CACHE_PREFIX = 'farmsetu_public_cache_v2_';

export function readPublicCache<T>(key: string, maxAgeMs?: number): { data: T; savedAt: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedRecord<T>;
    if (!parsed?.savedAt || parsed.data === undefined) return null;
    if (maxAgeMs) {
      const age = Date.now() - new Date(parsed.savedAt).getTime();
      if (age > maxAgeMs) return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writePublicCache<T>(key: string, data: T): string {
  const savedAt = new Date().toISOString();
  if (typeof window === 'undefined') return savedAt;
  try {
    const payload: CachedRecord<T> = { data, savedAt };
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return savedAt;
}

// Deduplicates concurrent GET requests for identical URLs across mounted dashboard widgets
const inFlightRequests = new Map<string, Promise<unknown>>();

export async function dedupedFetchJson<T>(url: string): Promise<T> {
  const existing = inFlightRequests.get(url);
  if (existing) return existing as Promise<T>;

  const promise = fetch(url)
    .then(async (resp) => {
      if (!resp.ok) throw new Error(`Request failed (${resp.status})`);
      return (await resp.json()) as T;
    })
    .finally(() => {
      inFlightRequests.delete(url);
    });

  inFlightRequests.set(url, promise);
  return promise;
}

export function useConnectivitySync() {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem('farmsetu_last_sync_iso');
    } catch {
      return null;
    }
  });
  const [reconnectTick, setReconnectTick] = useState(0);
  const wasOfflineRef = useRef(false);

  const markSynced = useCallback((iso?: string) => {
    const ts = iso || new Date().toISOString();
    setLastSyncedAt(ts);
    try {
      localStorage.setItem('farmsetu_last_sync_iso', ts);
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      if (wasOfflineRef.current) {
        wasOfflineRef.current = false;
        setReconnectTick((n) => n + 1);
      }
    };
    const onOffline = () => {
      wasOfflineRef.current = true;
      setIsOnline(false);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return {
    isOnline,
    lastSyncedAt,
    reconnectTick,
    markSynced,
  };
}
