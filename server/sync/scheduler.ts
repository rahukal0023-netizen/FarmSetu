import { fetchDistrictWeather, getWeatherSyncTelemetry } from '../services/weatherService.ts';
import {
  getMarketSyncLogs,
  getMarketSyncStatus,
  syncAllMarketSources,
  triggerInitialStoreHydration,
} from '../services/marketSyncService.ts';

export interface AppErrorLogEntry {
  id: string;
  module: string;
  message: string;
  timestamp: string;
}

const errorLogBuffer: AppErrorLogEntry[] = [];
const MAX_ERRORS = 100;

export function recordAppError(module: string, message: string) {
  const sanitized = message
    .replace(/AIza[0-9A-Za-z\-_]{16,}/g, '[REDACTED_KEY]')
    .replace(/api-key=[^&]+/gi, 'api-key=[REDACTED]')
    .replace(/Bearer\s+\S+/gi, 'Bearer [REDACTED]')
    .slice(0, 300);
  errorLogBuffer.unshift({
    id: `err_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    module,
    message: sanitized,
    timestamp: new Date().toISOString(),
  });
  if (errorLogBuffer.length > MAX_ERRORS) {
    errorLogBuffer.length = MAX_ERRORS;
  }
}

export function getRecentAppErrors(limit = 30): AppErrorLogEntry[] {
  return errorLogBuffer.slice(0, Math.max(1, Math.min(100, limit)));
}

const CORE_WEATHER_HUBS = [
  { district: 'Nagpur', state: 'Maharashtra' },
  { district: 'Nashik', state: 'Maharashtra' },
  { district: 'Indore', state: 'Madhya Pradesh' },
  { district: 'Ludhiana', state: 'Punjab' },
  { district: 'Guntur', state: 'Andhra Pradesh' },
];

let schedulerStarted = false;
let schedulerRunning = false;
let lastSchedulerRunAt: string | null = null;
let weatherTimer: NodeJS.Timeout | null = null;
let marketTimer: NodeJS.Timeout | null = null;

const WEATHER_INTERVAL_MS = 30 * 60 * 1000; // Every 30 minutes
const MARKET_INTERVAL_MS = 24 * 60 * 60 * 1000; // Daily non-destructive historical update

export async function runWeatherWarmup(force = false) {
  if (schedulerRunning) return;
  schedulerRunning = true;
  try {
    for (const hub of CORE_WEATHER_HUBS) {
      await fetchDistrictWeather(hub.district, hub.state, { forceRefresh: force });
    }
    lastSchedulerRunAt = new Date().toISOString();
  } catch (err) {
    recordAppError('weather_sync', err instanceof Error ? err.message : 'Weather warmup failed');
  } finally {
    schedulerRunning = false;
  }
}

export async function runMarketSyncCycle(options?: { adminIdToken?: string; state?: string }) {
  try {
    const res = await syncAllMarketSources({
      state: options?.state || 'Maharashtra',
      adminIdToken: options?.adminIdToken,
    });
    lastSchedulerRunAt = new Date().toISOString();
    for (const sourceResult of res.results) {
      if (sourceResult.status === 'failed') {
        recordAppError(`market_sync:${sourceResult.sourceId}`, sourceResult.message);
      }
    }
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Market sync failed';
    recordAppError('market_sync', msg);
    return null;
  }
}

export function startBackgroundSyncScheduler() {
  if (schedulerStarted) return;
  schedulerStarted = true;

  // Non-blocking initial warmup after server binds
  setTimeout(() => {
    triggerInitialStoreHydration();
    runWeatherWarmup(false).catch(() => undefined);
    const status = getMarketSyncStatus();
    const lastSuccessMs = status.lastSuccessAt ? new Date(status.lastSuccessAt).getTime() : 0;
    const isStale = !lastSuccessMs || Date.now() - lastSuccessMs > 18 * 60 * 60 * 1000;
    if (status.dailyCount === 0 || isStale) {
      runMarketSyncCycle().catch(() => undefined);
    }
  }, 3000);

  weatherTimer = setInterval(() => {
    runWeatherWarmup(true).catch(() => undefined);
  }, WEATHER_INTERVAL_MS);
  weatherTimer.unref?.();

  marketTimer = setInterval(() => {
    runMarketSyncCycle().catch(() => undefined);
  }, MARKET_INTERVAL_MS);
  marketTimer.unref?.();
}

export function getFullSyncDashboardStatus() {
  return {
    schedulerActive: schedulerStarted,
    lastSchedulerRunAt,
    intervalsMinutes: {
      weather: WEATHER_INTERVAL_MS / 60000,
      market: MARKET_INTERVAL_MS / 60000,
    },
    weather: getWeatherSyncTelemetry(),
    market: getMarketSyncStatus(),
    marketLogs: getMarketSyncLogs(15),
    recentErrors: getRecentAppErrors(20),
  };
}
