import crypto from 'crypto';

export interface MarketPriceRecord {
  id: string;
  commodity: string;
  variety?: string;
  grade?: string;
  state: string;
  district: string;
  mandi: string;
  minPriceInr: number;
  maxPriceInr: number;
  modalPriceInr: number;
  unit: string;
  arrivalDate: string;
  source: 'AGMARKNET (data.gov.in)' | 'eNAM Portal' | 'Admin Verified Entry';
  dataStatus: 'live' | 'cached' | 'historical';
  fetchedAt: string;
}

export type MarketRangeKey = '1m' | '3m' | '6m' | '1y' | '3y';

export interface MarketHistoryPoint {
  date: string;
  openPriceInr: number;
  closePriceInr: number;
  avgModalPriceInr: number;
  minPriceInr: number;
  maxPriceInr: number;
  sampleCount: number;
}

export interface MarketSeasonalityPoint {
  monthIndex: number; // 0..11
  month: string; // 'Jan'..'Dec'
  avgModalInr: number;
  sampleCount: number;
}

export interface MarketOutlookSummary {
  available: boolean;
  confidence: 'high' | 'moderate' | 'low' | 'unavailable';
  historicalMinInr: number | null;
  historicalMaxInr: number | null;
  historicalAvgInr: number | null;
  indicativeLowInr: number | null;
  indicativeHighInr: number | null;
  recentTrend: 'upward' | 'downward' | 'sideways' | 'unavailable';
  tradingDates: number;
  volatilityPct: number | null;
  methodologyKey: 'iqr_historical' | 'insufficient_history';
}

export type SellingSignal =
  | 'consider_selling'
  | 'monitor_market'
  | 'compare_nearby_markets'
  | 'insufficient_history';

export interface MarketHistoryStats {
  avgInr: number | null;
  minInr: number | null;
  maxInr: number | null;
  earliestInr: number | null;
  latestInr: number | null;
  movementInr: number | null;
  movementPct: number | null;
  volatilityPct: number | null;
  tradingDates: number;
  hasOhlcSpread: boolean;
}

export interface MarketComparisonRow {
  commodity: string;
  state: string;
  district: string;
  mandi: string;
  minPriceInr: number;
  maxPriceInr: number;
  avgModalInr: number;
  latestModalInr: number;
  movementPct: number | null;
  recordCount: number;
  latestDate: string;
}

export interface SellingIntelligenceProfile {
  commodity: string;
  typicalSeason: Record<'en' | 'hi' | 'mr', string>;
  peakPeriod: Record<'en' | 'hi' | 'mr', string>;
  leanPeriod: Record<'en' | 'hi' | 'mr', string>;
  storageAdvice: Record<'en' | 'hi' | 'mr', string>;
  demandSupplyFactors: Record<'en' | 'hi' | 'mr', string>;
  marketChannels: Record<'en' | 'hi' | 'mr', string>;
  transportNote: Record<'en' | 'hi' | 'mr', string>;
  signal: SellingSignal;
  signalBasis: Record<'en' | 'hi' | 'mr', string>;
  verifiedRecordsCount: number;
  latestModalInr: number | null;
}

export interface MarketSyncLogEntry {
  logId: string;
  source: string;
  status: 'success' | 'not_configured' | 'failed';
  recordsFetched: number;
  recordsStored: number;
  duplicatesSkipped: number;
  message: string;
  timestamp: string;
}

export interface MarketSyncStatus {
  configured: boolean;
  provider: string;
  resourceId: string;
  status: 'live' | 'not_configured' | 'cached' | 'error';
  message: string;
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  freshnessMinutes: number;
  recordCount: number;
  lastError: string | null;
}

const DATA_GOV_RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d6703';
const MARKET_FRESHNESS_MINUTES = 60;
const MAX_STORED_RECORDS = 10_000;
const MAX_SYNC_LOGS = 50;
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// In-memory store indexed by deterministic deduplication key (state+district+mandi+commodity+variety+date)
const priceRecordsMap = new Map<string, MarketPriceRecord>();
const syncLogs: MarketSyncLogEntry[] = [];

let lastAttemptAt: string | null = null;
let lastSuccessAt: string | null = null;
let lastError: string | null = null;

export function isDataGovConfigured(): boolean {
  const key = process.env.DATA_GOV_IN_API_KEY;
  return Boolean(key && key.trim().length > 0 && key !== 'MY_DATA_GOV_IN_API_KEY');
}

function buildRecordKey(r: {
  commodity: string;
  state: string;
  district: string;
  mandi: string;
  variety?: string;
  arrivalDate: string;
}): string {
  const raw = [
    r.state.toLowerCase().trim(),
    r.district.toLowerCase().trim(),
    r.mandi.toLowerCase().trim(),
    r.commodity.toLowerCase().trim(),
    (r.variety || '').toLowerCase().trim(),
    r.arrivalDate.trim(),
  ].join('|');
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 20);
}

function normalizeDateString(input: string): string | null {
  const trimmed = input.trim();
  const dmy = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  }
  const ymd = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (ymd) return trimmed;
  return null;
}

function parsePriceNumber(val: unknown): number | null {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0 || n > 1_000_000) return null;
  return Math.round(n);
}

function appendSyncLog(entry: MarketSyncLogEntry) {
  syncLogs.unshift(entry);
  if (syncLogs.length > MAX_SYNC_LOGS) {
    syncLogs.length = MAX_SYNC_LOGS;
  }
}

function trimStoreToCap() {
  if (priceRecordsMap.size <= MAX_STORED_RECORDS) return;
  const entries = Array.from(priceRecordsMap.entries()).sort((a, b) =>
    b[1].arrivalDate.localeCompare(a[1].arrivalDate)
  );
  priceRecordsMap.clear();
  for (const [k, v] of entries.slice(0, MAX_STORED_RECORDS)) {
    priceRecordsMap.set(k, v);
  }
}

export function getMarketSyncStatus(): MarketSyncStatus {
  const configured = isDataGovConfigured();
  const count = priceRecordsMap.size;
  let status: MarketSyncStatus['status'] = 'not_configured';
  let message =
    'Optional automatic sync is not enabled. Historical charts populate automatically from verified AGMARKNET imports or optional data.gov.in API sync.';

  if (configured) {
    if (lastSuccessAt) {
      const ageMs = Date.now() - new Date(lastSuccessAt).getTime();
      if (ageMs <= MARKET_FRESHNESS_MINUTES * 60 * 1000) {
        status = 'live';
        message = `Optional AGMARKNET sync connected (${count} verified records stored).`;
      } else {
        status = count > 0 ? 'cached' : 'error';
        message =
          count > 0
            ? `Showing verified historical records (${count}). Scheduled refresh is awaiting next update.`
            : 'Optional AGMARKNET sync is enabled and awaiting initial records.';
      }
    } else if (lastError) {
      status = 'error';
      message = `Optional AGMARKNET sync paused: ${lastError}`;
    } else {
      status = 'cached';
      message = 'Optional AGMARKNET sync is ready to import verified records.';
    }
  } else if (count > 0) {
    status = 'cached';
    message = `Showing ${count} verified historical mandi records.`;
  }

  return {
    configured,
    provider: 'AGMARKNET / Official Historical Imports',
    resourceId: DATA_GOV_RESOURCE_ID,
    status,
    message,
    lastAttemptAt,
    lastSuccessAt,
    freshnessMinutes: MARKET_FRESHNESS_MINUTES,
    recordCount: count,
    lastError,
  };
}

export function getMarketSyncLogs(limit = 20): MarketSyncLogEntry[] {
  return syncLogs.slice(0, Math.max(1, Math.min(50, limit)));
}

/**
 * Import verified historical mandi records from Super Admin uploads or official exports.
 * Strictly validates prices and dates, deduplicates by SHA-256 key, and never invents data.
 */
export function importVerifiedMarketRecords(
  rawRecords: unknown[],
  sourceLabel = 'Admin Verified Entry'
): { inserted: number; duplicates: number; invalid: number; total: number } {
  const allowedSource: MarketPriceRecord['source'] =
    sourceLabel.toLowerCase().includes('enam')
      ? 'eNAM Portal'
      : sourceLabel.toLowerCase().includes('agmarknet')
      ? 'AGMARKNET (data.gov.in)'
      : 'Admin Verified Entry';

  let inserted = 0;
  let duplicates = 0;
  let invalid = 0;
  const nowIso = new Date().toISOString();

  for (const item of rawRecords.slice(0, 2000)) {
    if (!item || typeof item !== 'object') {
      invalid += 1;
      continue;
    }
    const raw = item as Record<string, unknown>;
    const commodity = String(raw.commodity || '').trim().slice(0, 80);
    const state = String(raw.state || '').trim().slice(0, 80);
    const district = String(raw.district || '').trim().slice(0, 80);
    const mandi = String(raw.mandi || raw.market || '').trim().slice(0, 100);
    const arrivalRaw = String(raw.arrivalDate || raw.arrival_date || '').trim();
    const arrivalDate = normalizeDateString(arrivalRaw);

    const modalP = parsePriceNumber(raw.modalPriceInr ?? raw.modal_price);
    const minP = parsePriceNumber(raw.minPriceInr ?? raw.min_price) ?? modalP;
    const maxP = parsePriceNumber(raw.maxPriceInr ?? raw.max_price) ?? modalP;

    if (!commodity || !state || !district || !mandi || !arrivalDate || !modalP || !minP || !maxP) {
      invalid += 1;
      continue;
    }

    const safeMin = Math.min(minP, modalP, maxP);
    const safeMax = Math.max(minP, modalP, maxP);
    const variety = raw.variety ? String(raw.variety).trim().slice(0, 60) : undefined;
    const grade = raw.grade ? String(raw.grade).trim().slice(0, 40) : undefined;

    const id = buildRecordKey({ state, district, mandi, commodity, variety, arrivalDate });
    if (priceRecordsMap.has(id)) {
      duplicates += 1;
      continue;
    }

    priceRecordsMap.set(id, {
      id,
      commodity,
      variety,
      grade,
      state,
      district,
      mandi,
      minPriceInr: safeMin,
      maxPriceInr: safeMax,
      modalPriceInr: modalP,
      unit: 'INR / Quintal',
      arrivalDate,
      source: allowedSource,
      dataStatus: 'historical',
      fetchedAt: nowIso,
    });
    inserted += 1;
  }

  trimStoreToCap();
  if (inserted > 0) {
    lastSuccessAt = nowIso;
    lastError = null;
  }

  appendSyncLog({
    logId: `mimp_${Date.now()}`,
    source: allowedSource,
    status: inserted > 0 || duplicates > 0 ? 'success' : 'failed',
    recordsFetched: rawRecords.length,
    recordsStored: inserted,
    duplicatesSkipped: duplicates,
    message: `Imported ${inserted} verified historical records (${duplicates} duplicates skipped, ${invalid} invalid rejected).`,
    timestamp: nowIso,
  });

  return { inserted, duplicates, invalid, total: priceRecordsMap.size };
}

/**
 * Optionally synchronizes real mandi price records from data.gov.in AGMARKNET API.
 * Strictly validates payloads, skips duplicates, retries transient failures, and
 * NEVER overwrites existing valid records with invalid or empty responses.
 */
export async function syncAgmarknetMarketPrices(options?: {
  state?: string;
  commodity?: string;
  limit?: number;
}): Promise<MarketSyncLogEntry> {
  const nowIso = new Date().toISOString();
  lastAttemptAt = nowIso;

  if (!isDataGovConfigured()) {
    const entry: MarketSyncLogEntry = {
      logId: `msync_${Date.now()}`,
      source: 'AGMARKNET (data.gov.in)',
      status: 'not_configured',
      recordsFetched: 0,
      recordsStored: 0,
      duplicatesSkipped: 0,
      message:
        'Optional automatic sync is paused (DATA_GOV_IN_API_KEY not set). Admins can import verified historical records anytime.',
      timestamp: nowIso,
    };
    appendSyncLog(entry);
    return entry;
  }

  const apiKey = process.env.DATA_GOV_IN_API_KEY!.trim();
  const limit = Math.max(10, Math.min(500, options?.limit ?? 200));
  const queryParams = new URLSearchParams({
    'api-key': apiKey,
    format: 'json',
    limit: String(limit),
  });
  if (options?.state) queryParams.set('filters[state]', options.state);
  if (options?.commodity) queryParams.set('filters[commodity]', options.commodity);

  const url = `https://api.data.gov.in/resource/${DATA_GOV_RESOURCE_ID}?${queryParams.toString()}`;

  let lastFetchErr: string | null = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const resp = await fetch(url, { signal: AbortSignal.timeout(10000) });
      if (!resp.ok) {
        throw new Error(`data.gov.in returned HTTP ${resp.status}`);
      }
      const json = (await resp.json()) as { records?: Array<Record<string, unknown>> };

      if (!Array.isArray(json.records)) {
        throw new Error('Invalid payload schema: missing records array');
      }

      if (json.records.length === 0) {
        const emptyEntry: MarketSyncLogEntry = {
          logId: `msync_${Date.now()}`,
          source: 'AGMARKNET (data.gov.in)',
          status: 'success',
          recordsFetched: 0,
          recordsStored: 0,
          duplicatesSkipped: 0,
          message: 'API returned 0 records for this filter; existing verified data preserved.',
          timestamp: new Date().toISOString(),
        };
        lastError = null;
        appendSyncLog(emptyEntry);
        return emptyEntry;
      }

      let stored = 0;
      let duplicates = 0;
      const fetchedAt = new Date().toISOString();

      for (const raw of json.records) {
        const state = String(raw.state || '').trim();
        const district = String(raw.district || '').trim();
        const mandi = String(raw.market || '').trim();
        const commodity = String(raw.commodity || '').trim();
        const arrivalRaw = String(raw.arrival_date || '').trim();
        const arrivalDate = normalizeDateString(arrivalRaw);
        const minP = parsePriceNumber(raw.min_price);
        const maxP = parsePriceNumber(raw.max_price);
        const modalP = parsePriceNumber(raw.modal_price);

        if (!state || !district || !mandi || !commodity || !arrivalDate || !modalP) {
          continue;
        }
        const id = buildRecordKey({
          state,
          district,
          mandi,
          commodity,
          variety: String(raw.variety || ''),
          arrivalDate,
        });

        if (priceRecordsMap.has(id)) {
          duplicates += 1;
          continue;
        }

        priceRecordsMap.set(id, {
          id,
          commodity,
          variety: raw.variety ? String(raw.variety).trim() : undefined,
          grade: raw.grade ? String(raw.grade).trim() : undefined,
          state,
          district,
          mandi,
          minPriceInr: minP ? Math.min(minP, modalP) : modalP,
          maxPriceInr: maxP ? Math.max(maxP, modalP) : modalP,
          modalPriceInr: modalP,
          unit: 'INR / Quintal',
          arrivalDate,
          source: 'AGMARKNET (data.gov.in)',
          dataStatus: 'live',
          fetchedAt,
        });
        stored += 1;
      }

      trimStoreToCap();
      lastSuccessAt = fetchedAt;
      lastError = null;
      const entry: MarketSyncLogEntry = {
        logId: `msync_${Date.now()}`,
        source: 'AGMARKNET (data.gov.in)',
        status: 'success',
        recordsFetched: json.records.length,
        recordsStored: stored,
        duplicatesSkipped: duplicates,
        message: `Validated ${json.records.length} rows, stored ${stored} new, skipped ${duplicates} duplicates.`,
        timestamp: fetchedAt,
      };
      appendSyncLog(entry);
      return entry;
    } catch (err) {
      const sanitized = (err instanceof Error ? err.message : 'Market sync failed').replace(
        /api-key=[^&]+/gi,
        'api-key=[REDACTED]'
      );
      lastFetchErr = sanitized;
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 1200 * attempt));
      }
    }
  }

  lastError = lastFetchErr || 'Market API request failed';
  const failEntry: MarketSyncLogEntry = {
    logId: `msync_${Date.now()}`,
    source: 'AGMARKNET (data.gov.in)',
    status: 'failed',
    recordsFetched: 0,
    recordsStored: 0,
    duplicatesSkipped: 0,
    message: lastError,
    timestamp: new Date().toISOString(),
  };
  appendSyncLog(failEntry);
  return failEntry;
}

export function queryMarketPrices(filters: {
  commodity?: string;
  state?: string;
  district?: string;
  mandi?: string;
  limit?: number;
}): {
  records: MarketPriceRecord[];
  totalMatched: number;
  commodities: string[];
  states: string[];
  districts: string[];
  mandis: string[];
} {
  const all = Array.from(priceRecordsMap.values());
  const commodities = Array.from(new Set(all.map((r) => r.commodity))).sort();
  const states = Array.from(new Set(all.map((r) => r.state))).sort();

  const sFilter = (filters.state || '').trim().toLowerCase();
  const dFilter = (filters.district || '').trim().toLowerCase();
  const mFilter = (filters.mandi || '').trim().toLowerCase();
  const cFilter = (filters.commodity || '').trim().toLowerCase();

  const districts = Array.from(
    new Set(all.filter((r) => !sFilter || r.state.toLowerCase() === sFilter).map((r) => r.district))
  ).sort();
  const mandis = Array.from(
    new Set(
      all
        .filter(
          (r) =>
            (!sFilter || r.state.toLowerCase() === sFilter) &&
            (!dFilter || r.district.toLowerCase() === dFilter)
        )
        .map((r) => r.mandi)
    )
  ).sort();

  const filtered = all
    .filter((r) => {
      if (cFilter && !r.commodity.toLowerCase().includes(cFilter)) return false;
      if (sFilter && r.state.toLowerCase() !== sFilter) return false;
      if (dFilter && r.district.toLowerCase() !== dFilter) return false;
      if (mFilter && r.mandi.toLowerCase() !== mFilter) return false;
      return true;
    })
    .sort((a, b) => b.arrivalDate.localeCompare(a.arrivalDate));

  const limit = Math.max(1, Math.min(200, filters.limit ?? 60));
  return {
    records: filtered.slice(0, limit),
    totalMatched: filtered.length,
    commodities,
    states,
    districts,
    mandis,
  };
}

function rangeToDays(range?: string, fallbackDays?: number): { range: MarketRangeKey; days: number } {
  switch ((range || '').toLowerCase()) {
    case '1m':
      return { range: '1m', days: 30 };
    case '3m':
      return { range: '3m', days: 90 };
    case '6m':
      return { range: '6m', days: 180 };
    case '1y':
      return { range: '1y', days: 365 };
    case '3y':
      return { range: '3y', days: 1095 };
    default:
      if (fallbackDays === 7 || fallbackDays === 30) return { range: '1m', days: 30 };
      if (fallbackDays === 90) return { range: '3m', days: 90 };
      return { range: '1y', days: 365 };
  }
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  const next = sorted[base + 1];
  return next !== undefined ? sorted[base] + rest * (next - sorted[base]) : sorted[base];
}

export function computeMarketHistory(params: {
  commodity: string;
  state?: string;
  district?: string;
  mandi?: string;
  range?: MarketRangeKey | string;
  days?: 7 | 30 | 90;
}): {
  range: MarketRangeKey;
  points: MarketHistoryPoint[];
  stats: MarketHistoryStats;
  monthlySeasonality: MarketSeasonalityPoint[];
  outlook: MarketOutlookSummary;
  signal: SellingSignal;
  signalExplanation: string;
  latestModalInr: number | null;
  periodAvgInr: number | null;
} {
  const { range, days } = rangeToDays(params.range, params.days);
  const cFilter = (params.commodity || '').trim().toLowerCase();
  const sFilter = (params.state || '').trim().toLowerCase();
  const dFilter = (params.district || '').trim().toLowerCase();
  const mFilter = (params.mandi || '').trim().toLowerCase();

  // Filter strictly by crop/location first; then use the latest recorded date or today as cutoff anchor
  // so historical archive imports (e.g. 2024-2025) still render cleanly in 1M/3M/6M/1Y/3Y windows.
  const locationMatches = Array.from(priceRecordsMap.values()).filter((r) => {
    if (cFilter && !r.commodity.toLowerCase().includes(cFilter)) return false;
    if (sFilter && r.state.toLowerCase() !== sFilter) return false;
    if (dFilter && r.district.toLowerCase() !== dFilter) return false;
    if (mFilter && r.mandi.toLowerCase() !== mFilter) return false;
    return true;
  });

  if (locationMatches.length === 0) {
    return {
      range,
      points: [],
      stats: {
        avgInr: null,
        minInr: null,
        maxInr: null,
        earliestInr: null,
        latestInr: null,
        movementInr: null,
        movementPct: null,
        volatilityPct: null,
        tradingDates: 0,
        hasOhlcSpread: false,
      },
      monthlySeasonality: [],
      outlook: {
        available: false,
        confidence: 'unavailable',
        historicalMinInr: null,
        historicalMaxInr: null,
        historicalAvgInr: null,
        indicativeLowInr: null,
        indicativeHighInr: null,
        recentTrend: 'unavailable',
        tradingDates: 0,
        volatilityPct: null,
        methodologyKey: 'insufficient_history',
      },
      signal: 'insufficient_history',
      signalExplanation:
        'No verified historical records are available for this selection yet.',
      latestModalInr: null,
      periodAvgInr: null,
    };
  }

  const maxDateMs = Math.max(
    ...locationMatches.map((r) => new Date(r.arrivalDate).getTime()).filter((t) => !Number.isNaN(t))
  );
  const anchorMs = Number.isFinite(maxDateMs) ? maxDateMs : Date.now();
  const cutoffMs = anchorMs - days * 24 * 60 * 60 * 1000;

  const matching = locationMatches.filter((r) => {
    const t = new Date(r.arrivalDate).getTime();
    return Number.isNaN(t) || t >= cutoffMs;
  });

  const byDate = new Map<string, MarketPriceRecord[]>();
  for (const r of matching) {
    const arr = byDate.get(r.arrivalDate) || [];
    arr.push(r);
    byDate.set(r.arrivalDate, arr);
  }

  const points: MarketHistoryPoint[] = Array.from(byDate.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, list]) => {
      const sortedModals = list.map((x) => x.modalPriceInr).sort((a, b) => a - b);
      const minP = Math.min(...list.map((x) => x.minPriceInr));
      const maxP = Math.max(...list.map((x) => x.maxPriceInr));
      const avgModal = Math.round(
        list.reduce((sum, x) => sum + x.modalPriceInr, 0) / list.length
      );
      return {
        date,
        openPriceInr: sortedModals[0] ?? avgModal,
        closePriceInr: avgModal,
        avgModalPriceInr: avgModal,
        minPriceInr: minP,
        maxPriceInr: maxP,
        sampleCount: list.length,
      };
    });

  const modals = points.map((p) => p.avgModalPriceInr);
  const sortedModals = [...modals].sort((a, b) => a - b);
  const periodAvg =
    modals.length > 0 ? Math.round(modals.reduce((s, v) => s + v, 0) / modals.length) : null;
  const minInr = points.length > 0 ? Math.min(...points.map((p) => p.minPriceInr)) : null;
  const maxInr = points.length > 0 ? Math.max(...points.map((p) => p.maxPriceInr)) : null;
  const earliestInr = points[0]?.avgModalPriceInr ?? null;
  const latestInr = points[points.length - 1]?.avgModalPriceInr ?? null;
  const movementInr = earliestInr !== null && latestInr !== null ? latestInr - earliestInr : null;
  const movementPct =
    earliestInr && earliestInr > 0 && movementInr !== null
      ? Number(((movementInr / earliestInr) * 100).toFixed(1))
      : null;

  let volatilityPct: number | null = null;
  if (modals.length >= 2 && periodAvg && periodAvg > 0) {
    const variance =
      modals.reduce((acc, v) => acc + (v - periodAvg) ** 2, 0) / modals.length;
    volatilityPct = Number(((Math.sqrt(variance) / periodAvg) * 100).toFixed(1));
  }

  const hasOhlcSpread = points.some((p) => p.maxPriceInr > p.minPriceInr);

  // Monthly seasonality (only meaningful when spanning >= 2 distinct calendar months)
  const byMonth = new Map<number, number[]>();
  for (const r of matching) {
    const d = new Date(r.arrivalDate);
    if (Number.isNaN(d.getTime())) continue;
    const mIdx = d.getUTCMonth();
    const list = byMonth.get(mIdx) || [];
    list.push(r.modalPriceInr);
    byMonth.set(mIdx, list);
  }
  const monthlySeasonality: MarketSeasonalityPoint[] =
    byMonth.size >= 2
      ? Array.from(byMonth.entries())
          .sort((a, b) => a[0] - b[0])
          .map(([monthIndex, vals]) => ({
            monthIndex,
            month: MONTH_LABELS[monthIndex],
            avgModalInr: Math.round(vals.reduce((s, v) => s + v, 0) / vals.length),
            sampleCount: vals.length,
          }))
      : [];

  // Indicative outlook: strictly refuse numerical outlook when < 5 distinct trading dates exist
  let outlook: MarketOutlookSummary;
  if (points.length >= 5 && periodAvg !== null && minInr !== null && maxInr !== null) {
    const q1 = Math.round(quantile(sortedModals, 0.25));
    const q3 = Math.round(quantile(sortedModals, 0.75));
    const tailSlice = modals.slice(-Math.max(2, Math.floor(modals.length / 3)));
    const headSlice = modals.slice(0, Math.max(2, Math.floor(modals.length / 3)));
    const tailAvg = tailSlice.reduce((s, v) => s + v, 0) / tailSlice.length;
    const headAvg = headSlice.reduce((s, v) => s + v, 0) / headSlice.length;
    const trendRatio = headAvg > 0 ? tailAvg / headAvg : 1;

    outlook = {
      available: true,
      confidence: points.length >= 30 ? 'high' : points.length >= 12 ? 'moderate' : 'low',
      historicalMinInr: minInr,
      historicalMaxInr: maxInr,
      historicalAvgInr: periodAvg,
      indicativeLowInr: q1,
      indicativeHighInr: q3,
      recentTrend: trendRatio >= 1.04 ? 'upward' : trendRatio <= 0.96 ? 'downward' : 'sideways',
      tradingDates: points.length,
      volatilityPct,
      methodologyKey: 'iqr_historical',
    };
  } else {
    outlook = {
      available: false,
      confidence: 'unavailable',
      historicalMinInr: minInr,
      historicalMaxInr: maxInr,
      historicalAvgInr: periodAvg,
      indicativeLowInr: null,
      indicativeHighInr: null,
      recentTrend: 'unavailable',
      tradingDates: points.length,
      volatilityPct,
      methodologyKey: 'insufficient_history',
    };
  }

  let signal: SellingSignal = 'insufficient_history';
  let signalExplanation = 'Fewer than 3 trading dates recorded. Compare nearby mandis directly before selling.';
  if (points.length >= 3 && latestInr !== null && periodAvg !== null && periodAvg > 0) {
    const ratio = latestInr / periodAvg;
    if (ratio >= 1.07) {
      signal = 'consider_selling';
      signalExplanation = `Recorded modal price (₹${latestInr}/qtl) is ${((ratio - 1) * 100).toFixed(1)}% above the period average (₹${periodAvg}/qtl). Informational indicator only.`;
    } else if (ratio <= 0.94) {
      signal = 'compare_nearby_markets';
      signalExplanation = `Recorded modal price (₹${latestInr}/qtl) is ${((1 - ratio) * 100).toFixed(1)}% below the period average (₹${periodAvg}/qtl). Compare net realization across nearby mandis.`;
    } else {
      signal = 'monitor_market';
      signalExplanation = `Recorded modal price (₹${latestInr}/qtl) is tracking within the period average band (₹${periodAvg}/qtl).`;
    }
  }

  return {
    range,
    points,
    stats: {
      avgInr: periodAvg,
      minInr,
      maxInr,
      earliestInr,
      latestInr,
      movementInr,
      movementPct,
      volatilityPct,
      tradingDates: points.length,
      hasOhlcSpread,
    },
    monthlySeasonality,
    outlook,
    signal,
    signalExplanation,
    latestModalInr: latestInr,
    periodAvgInr: periodAvg,
  };
}

export function compareMarketOptions(filters: {
  commodity?: string;
  state?: string;
  limit?: number;
}): MarketComparisonRow[] {
  const cFilter = (filters.commodity || '').trim().toLowerCase();
  const sFilter = (filters.state || '').trim().toLowerCase();

  const groups = new Map<string, MarketPriceRecord[]>();
  for (const r of priceRecordsMap.values()) {
    if (cFilter && !r.commodity.toLowerCase().includes(cFilter)) continue;
    if (sFilter && r.state.toLowerCase() !== sFilter) continue;
    const key = `${r.commodity.toLowerCase()}|${r.state.toLowerCase()}|${r.district.toLowerCase()}|${r.mandi.toLowerCase()}`;
    const arr = groups.get(key) || [];
    arr.push(r);
    groups.set(key, arr);
  }

  const rows: MarketComparisonRow[] = Array.from(groups.values()).map((list) => {
    const sorted = [...list].sort((a, b) => a.arrivalDate.localeCompare(b.arrivalDate));
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const movementPct =
      sorted.length >= 2 && first.modalPriceInr > 0
        ? Number((((last.modalPriceInr - first.modalPriceInr) / first.modalPriceInr) * 100).toFixed(1))
        : null;
    return {
      commodity: last.commodity,
      state: last.state,
      district: last.district,
      mandi: last.mandi,
      minPriceInr: Math.min(...sorted.map((x) => x.minPriceInr)),
      maxPriceInr: Math.max(...sorted.map((x) => x.maxPriceInr)),
      avgModalInr: Math.round(sorted.reduce((s, x) => s + x.modalPriceInr, 0) / sorted.length),
      latestModalInr: last.modalPriceInr,
      movementPct,
      recordCount: sorted.length,
      latestDate: last.arrivalDate,
    };
  });

  rows.sort((a, b) => b.recordCount - a.recordCount || b.latestModalInr - a.latestModalInr);
  return rows.slice(0, Math.max(1, Math.min(50, filters.limit ?? 20)));
}

const SEASONAL_CROP_CALENDARS: Array<Omit<SellingIntelligenceProfile, 'signal' | 'signalBasis' | 'verifiedRecordsCount' | 'latestModalInr'>> = [
  {
    commodity: 'Soybean',
    typicalSeason: {
      en: 'Kharif harvest (October – December); peak arrivals usually in Oct–Nov.',
      hi: 'खरीफ कटाई (अक्टूबर – दिसंबर); प्रमुख आवक सामान्यतः अक्टूबर–नवंबर में।',
      mr: 'खरीप काढणी (ऑक्टोबर – डिसेंबर); प्रमुख आवक साधारणतः ऑक्टोबर–नोव्हेंबरमध्ये.',
    },
    peakPeriod: {
      en: 'Often firmer in late dry season (Apr–Jun) when mandi arrivals taper off (seasonal tendency, not guaranteed).',
      hi: 'गर्मियों के अंत (अप्रैल–जून) में आवक घटने पर भाव अक्सर मजबूत रहते हैं (मौसमी प्रवृत्ति, गारंटी नहीं)।',
      mr: 'उन्हाळ्याच्या शेवटी (एप्रिल–जून) आवक कमी झाल्यावर दर बहुदा स्थिर किंवा चांगले राहतात (हंगामी कल, हमी नाही).',
    },
    leanPeriod: {
      en: 'Immediate post-harvest months (Oct–Nov) often see higher supply pressure.',
      hi: 'कटाई के तुरंत बाद (अक्टूबर–नवंबर) अधिक आवक से दबाव रह सकता है।',
      mr: 'काढणीनंतर लगेच (ऑक्टोबर–नोव्हेंबर) जास्त आवकीमुळे दरावर दबाव असू शकतो.',
    },
    storageAdvice: {
      en: 'Dry grains below 10–12% moisture before storage in clean, airtight gunny/hermetic bags to avoid fungal heating.',
      hi: 'भंडारण से पहले नमी 10–12% से नीचे लाएँ और साफ, सूखी बोरियों में रखें।',
      mr: 'साठवणीपूर्वी सोयाबीनमधील ओलावा 10–12% खाली ठेवा आणि स्वच्छ, कोरड्या पोत्यांत साठवा.',
    },
    demandSupplyFactors: {
      en: 'Oil-mill crushing demand, soymeal export parity, domestic edible oil policies, and monsoon acreage reports.',
      hi: 'ऑयल मिल मांग, सोयामील निर्यात, खाद्य तेल नीतियां और मानसून बुवाई क्षेत्र।',
      mr: 'तेल गिरणी मागणी, सोयापेंड निर्यात, खाद्यतेल धोरण आणि मान्सून पेरणी क्षेत्र.',
    },
    marketChannels: {
      en: 'APMC mandis, eNAM inter-mandi bidding, FPO aggregation centres, and oil-extraction processors.',
      hi: 'APMC मंडी, eNAM ऑनलाइन बोली, FPO संग्रह केंद्र और ऑयल प्रोसेसर।',
      mr: 'APMC बाजार समिती, eNAM लिलाव, FPO संकलन केंद्र आणि तेल प्रक्रिया उद्योग.',
    },
    transportNote: {
      en: 'Check moisture deduction and weighment charges before hauling to a distant district mandi.',
      hi: 'दूर की मंडी जाने से पहले भाड़ा, नमी कटौती और तौल खर्च की तुलना करें।',
      mr: 'दूरच्या बाजारात नेण्यापूर्वी वाहतूक खर्च, ओलावा कपात आणि हमाली-तौल खर्चाची तुलना करा.',
    },
  },
  {
    commodity: 'Cotton',
    typicalSeason: {
      en: 'Kharif picking (November – March); staggered arrivals across 3–4 pickings.',
      hi: 'खरीफ तुड़ाई (नवंबर – मार्च); 3–4 तुड़ाइयों में आवक।',
      mr: 'खरीप वेचणी (नोव्हेंबर – मार्च); 3–4 वेचणीत आवक.',
    },
    peakPeriod: {
      en: 'Clean, dry early/mid-season pickings with strong staple length tend to fetch better grading.',
      hi: 'साफ, सूखी और लंबे रेशे वाली रुई को बेहतर ग्रेड और भाव मिलते हैं।',
      mr: 'स्वच्छ, कोरड्या व लांब धाग्याच्या कापसाला चांगली प्रतवारी मिळते.',
    },
    leanPeriod: {
      en: 'High-moisture late or rain-affected lots frequently face quality deductions.',
      hi: 'अधिक नमी या बारिश से भीगी कपास में कटौती अधिक होती है।',
      mr: 'जास्त ओलावा किंवा पावसामुळे भिजलेल्या कापसात दराची कपात होऊ शकते.',
    },
    storageAdvice: {
      en: 'Shade-dry kapas to safe moisture levels and keep varieties separated before ginning sale.',
      hi: 'कपास को छाया में सुखाएँ और किस्म के अनुसार अलग-अलग रखें।',
      mr: 'कापूस सावलीत वाळवा आणि वाणानुसार वेगळा साठवा.',
    },
    demandSupplyFactors: {
      en: 'Textile mill yarn demand, CCI procurement announcements, global cotton stocks, and staple quality.',
      hi: 'स्पिनिंग मिल मांग, CCI खरीद, वैश्विक स्टॉक और रेशे की गुणवत्ता।',
      mr: 'सूत गिरणी मागणी, CCI खरेदी, जागतिक साठा आणि धाग्याची लांबी.',
    },
    marketChannels: {
      en: 'APMC cotton yards, CCI centres (when open), FPO collectives, and licensed ginning factories.',
      hi: 'APMC मंडी, CCI केंद्र (जब खुले हों), FPO और जिनिंग मिल।',
      mr: 'APMC कापूस यार्ड, CCI केंद्र (सुरू असल्यास), FPO आणि जिनिंग कारखाने.',
    },
    transportNote: {
      en: 'Compare loose kapas freight vs nearby ginning gate pricing after accounting for loading/unloading.',
      hi: 'खुली कपास भाड़ा और पास की जिनिंग मिल की शुद्ध प्राप्ति की तुलना करें।',
      mr: 'वाहतूक व हमाली खर्च वजा करून जवळची बाजार समिती आणि जिनिंग मिलची तुलना करा.',
    },
  },
  {
    commodity: 'Turmeric',
    typicalSeason: {
      en: 'Harvest (January – April); cured dry finger turmeric arrives primarily Feb–May.',
      hi: 'कटाई (जनवरी – अप्रैल); सूखी हल्दी की प्रमुख आवक फरवरी–मई में।',
      mr: 'काढणी (जानेवारी – एप्रिल); सुक्या हळदीची आवक मुख्यतः फेब्रुवारी–मे मध्ये.',
    },
    peakPeriod: {
      en: 'Post-curing off-season (Jul–Nov) can show steadier demand when fresh harvest supply is low.',
      hi: 'बरसात व त्योहारों (जुलाई–नवंबर) में ताजी आवक कम होने से मांग स्थिर रह सकती है।',
      mr: 'सणासुदीच्या काळात (जुलै–नोव्हेंबर) ताजी आवक कमी असल्याने मागणी चांगली राहते.',
    },
    leanPeriod: {
      en: 'Heavy harvest arrivals (Feb–Apr) often create short-term buyer selectivity.',
      hi: 'कटाई के पीक (फरवरी–अप्रैल) में आवक बढ़ने से कीमतों पर दबाव रहता है।',
      mr: 'काढणीच्या मुख्य काळात (फेब्रुवारी–एप्रिल) जास्त आवकेमुळे दरावर दबाव राहतो.',
    },
    storageAdvice: {
      en: 'Store properly boiled, dried (≤10% moisture), and polished/unpolished lots in dry, aerated warehouses.',
      hi: 'उबली व सूखी (≤10% नमी) हल्दी को हवादार सूखे गोदाम में रखें।',
      mr: 'उकडलेली व वाळलेली (≤10% ओलावा) हळद कोरड्या, हवेशीर गोदामात साठवा.',
    },
    demandSupplyFactors: {
      en: 'Curcumin content, spice export orders, festival consumption, and carryover stock in Sangli/Nizamabad/Erode.',
      hi: 'करक्यूमिन मात्रा, मसाला निर्यात मांग, त्योहार खपत और पुराना स्टॉक।',
      mr: 'कर्क्युमिन प्रमाण, मसाला निर्यात, सणांची मागणी आणि सांगली/निजामाबाद/इरोडमधील साठा.',
    },
    marketChannels: {
      en: 'Specialized spice mandis (e.g., Sangli, Nizamabad, Erode), eNAM, FPO grading hubs, and spice exporters.',
      hi: 'मसाला मंडी (सांगली, निजामाबाद, इरोड), eNAM, FPO और मसाला निर्यातक।',
      mr: 'मसाला बाजारपेठ (सांगली, निजामाबाद, इरोड), eNAM, FPO आणि निर्यातक.',
    },
    transportNote: {
      en: 'Factor in curing/polishing fees and warehouse rent before holding for later months.',
      hi: 'लंबी अवधि तक रखने से पहले गोदाम किराया और पॉलिशिंग खर्च जोड़कर आकलन करें।',
      mr: 'साठवणूक करण्यापूर्वी गोदाम भाडे व पॉलिशिंग खर्चाचा हिशोब करा.',
    },
  },
  {
    commodity: 'Onion',
    typicalSeason: {
      en: 'Three cycles: Kharif (Nov–Jan), Late Kharif (Jan–Mar), and Rabi storage crop (Apr–Jun).',
      hi: 'तीन मौसम: खरीफ (नवंबर–जनवरी), लेट खरीफ (जनवरी–मार्च), और रबी भंडारण (अप्रैल–जून)।',
      mr: 'तीन हंगाम: खरीप (नोव्हेंबर–जानेवारी), लेट खरीप (जानेवारी–मार्च) आणि उन्हाळी/रब्बी (एप्रिल–जून).',
    },
    peakPeriod: {
      en: 'Stored Rabi onion quality drives late-monsoon/festive market balance (Sep–Nov) depending on weather and policy.',
      hi: 'रबी भंडारण की गुणवत्ता सितंबर–नवंबर के भाव तय करती है (मौसम व नीति पर निर्भर)।',
      mr: 'उन्हाळी साठवणीतील गुणवत्ता सप्टेंबर–नोव्हेंबरमधील बाजाराचा समतोल ठरवते.',
    },
    leanPeriod: {
      en: 'Fresh Rabi harvest peaks (Apr–May) typically carry higher arrival volumes.',
      hi: 'रबी कटाई पीक (अप्रैल–मई) में आवक बहुत अधिक रहती है।',
      mr: 'उन्हाळी काढणीच्या काळात (एप्रिल–मे) आवक जास्त असते.',
    },
    storageAdvice: {
      en: 'Only store well-cured Rabi bulbs in ventilated chawls; sort damaged bulbs frequently to prevent rotting.',
      hi: 'केवल अच्छी तरह सूखे रबी प्याज को हवादार कांदा चाळ में रखें और खराब प्याज निकालते रहें।',
      mr: 'केवळ चांगला वाळलेला उन्हाळी कांदा हवेशीर चाळीत साठवा व सडलेले कांदे नियमित काढा.',
    },
    demandSupplyFactors: {
      en: 'Storage weight loss, unseasonal rains, export policy changes, and retail supply across metros.',
      hi: 'भंडारण क्षति, बेमौसम बारिश, निर्यात नीति और शहरी खपत।',
      mr: 'साठवणुकीतील घट, अवकाळी पाऊस, निर्यात धोरण आणि मोठ्या शहरांतील मागणी.',
    },
    marketChannels: {
      en: 'APMC onion mandis (e.g., Lasalgaon/Pimpalgaon), eNAM, FPOs, and dehydration processors.',
      hi: 'APMC प्याज मंडी, eNAM, FPO और डिहाइड्रेशन प्रोसेसर।',
      mr: 'APMC कांदा बाजार, eNAM, FPO आणि प्रक्रिया उद्योग.',
    },
    transportNote: {
      en: 'Avoid long transit delays during humid weather to reduce shrinkage and transit damage.',
      hi: 'नमी वाले मौसम में लंबी ढुलाई से बचें ताकि खराब होने से नुकसान न हो।',
      mr: 'दमट हवामानात लांबचा प्रवास टाळा म्हणजे घट व नुकसान कमी होईल.',
    },
  },
  {
    commodity: 'Wheat',
    typicalSeason: {
      en: 'Rabi harvest (March – May); primary mandi arrivals occur across Apr–May.',
      hi: 'रबी कटाई (मार्च – मई); मुख्य आवक अप्रैल–मई में।',
      mr: 'रब्बी काढणी (मार्च – मे); मुख्य आवक एप्रिल–मे मध्ये.',
    },
    peakPeriod: {
      en: 'Higher-protein/graded milling lots often earn premiums outside peak harvest months.',
      hi: 'अच्छे दाने व प्रोटीन वाले गेहूं को पीक कटाई के बाद बेहतर मांग मिल सकती है।',
      mr: 'चांगल्या प्रतीच्या व स्वच्छ गव्हाला हंगामानंतर चांगली मागणी मिळते.',
    },
    leanPeriod: {
      en: 'Harvest rush (April) brings heavy volumes and higher moisture discounts.',
      hi: 'अप्रैल में भारी आवक और नमी कटौती का दबाव हो सकता है।',
      mr: 'एप्रिलमध्ये जास्त आवक व ओलाव्यामुळे दरावर तात्पुरता दबाव असू शकतो.',
    },
    storageAdvice: {
      en: 'Clean and dry grain below 12% moisture; use insect-proof bags and avoid floor dampness.',
      hi: 'नमी 12% से कम रखें और कीट-रोधी सूखे बैग में ऊँचे स्थान पर रखें।',
      mr: 'ओलावा 12% खाली ठेवा आणि किडींपासून संरक्षित, कोरड्या पोत्यांत साठवा.',
    },
    demandSupplyFactors: {
      en: 'Government procurement announcements, flour-mill demand, heat-stress yield news, and regional stocks.',
      hi: 'सरकारी खरीद, फ्लोर मिल मांग, गर्मी से उपज असर और क्षेत्रीय स्टॉक।',
      mr: 'सरकारी खरेदी, पीठ गिरण्यांची मागणी, तापमानाचा परिणाम आणि प्रादेशिक साठा.',
    },
    marketChannels: {
      en: 'APMC mandis, official procurement centres, flour mills, and FPO direct buyers.',
      hi: 'APMC मंडी, सरकारी खरीद केंद्र, फ्लोर मिल और FPO।',
      mr: 'APMC मंडी, शासकीय खरेदी केंद्र, गिरण्या आणि FPO.',
    },
    transportNote: {
      en: 'Check bag weight rules and moisture testing norms at the procurement gate before dispatch.',
      hi: 'भेजने से पहले खरीद केंद्र के नमी और वजन नियमों की पुष्टि करें।',
      mr: 'विक्रीपूर्वी खरेदी केंद्राचे ओलावा व वजन नियम तपासून घ्या.',
    },
  },
  {
    commodity: 'Chana (Bengal Gram)',
    typicalSeason: {
      en: 'Rabi harvest (February – April); bulk arrivals during Mar–Apr.',
      hi: 'रबी कटाई (फ़रवरी – अप्रैल); मुख्य आवक मार्च–अप्रैल में।',
      mr: 'रब्बी काढणी (फेब्रुवारी – एप्रिल); मुख्य आवक मार्च–एप्रिलमध्ये.',
    },
    peakPeriod: {
      en: 'Festival and winter dal-mill demand (Aug–Nov) often lifts off-season inquiries.',
      hi: 'त्योहार व सर्दी के मौसम (अगस्त–नवंबर) में दाल मिल की मांग बढ़ सकती है।',
      mr: 'सण व हिवाळ्यात (ऑगस्ट–नोव्हेंबर) डाळ मिलची मागणी वाढू शकते.',
    },
    leanPeriod: {
      en: 'Immediate harvest arrivals (Mar–Apr) usually keep local prices closer to seasonal averages.',
      hi: 'कटाई के समय (मार्च–अप्रैल) आपूर्ति बढ़ने से दाम सामान्य स्तर के आसपास रहते हैं।',
      mr: 'काढणीच्या वेळी (मार्च–एप्रिल) पुरवठा वाढल्याने दर सरासरीच्या जवळ राहतात.',
    },
    storageAdvice: {
      en: 'Keep grain clean and protected against pulse beetle (bruchid) with airtight storage.',
      hi: 'चने को एयरटाइट बोरियों या डब्बों में रखकर घुन/कीट से बचाएँ।',
      mr: 'हरभऱ्याला भुंग्यापासून वाचवण्यासाठी हवाबंद साठवणूक करा.',
    },
    demandSupplyFactors: {
      en: 'Dal-mill processing margins, import policies on pulses, and Rabi sowing area.',
      hi: 'दाल मिल मांग, दलहन आयात नीति और रबी बुवाई क्षेत्र।',
      mr: 'डाळ मिल मागणी, कडधान्य आयात धोरण आणि रब्बी पेरणी क्षेत्र.',
    },
    marketChannels: {
      en: 'APMC mandis, eNAM, state/central pulse procurement centres, and dal mills.',
      hi: 'APMC मंडी, eNAM, दलहन खरीद केंद्र और दाल मिल।',
      mr: 'APMC बाजार, eNAM, शासकीय खरेदी केंद्र आणि डाळ मिल.',
    },
    transportNote: {
      en: 'Compare bold-seed (Kabuli/graded Desi) premiums at neighbouring district dal hubs.',
      hi: 'पास के दाल मिल केंद्र पर मोटे दाने के प्रीमियम और भाड़े की तुलना करें।',
      mr: 'जवळच्या डाळ मिल केंद्रातील दर व वाहतूक खर्चाची तुलना करा.',
    },
  },
];

export function getSellingIntelligenceProfiles(params?: {
  commodity?: string;
  state?: string;
}): SellingIntelligenceProfile[] {
  const cFilter = (params?.commodity || '').trim().toLowerCase();

  return SEASONAL_CROP_CALENDARS.filter(
    (item) => !cFilter || item.commodity.toLowerCase().includes(cFilter)
  ).map((item) => {
    const history = computeMarketHistory({
      commodity: item.commodity,
      state: params?.state,
      range: '1y',
    });

    const signalBasis: Record<'en' | 'hi' | 'mr', string> =
      history.signal === 'consider_selling'
        ? {
            en: `Latest verified modal price (₹${history.latestModalInr}/qtl) sits noticeably above the recorded 1-year average (₹${history.periodAvgInr}/qtl). Informational only.`,
            hi: `नवीनतम सत्यापित मॉडल भाव (₹${history.latestModalInr}/क्विंटल) दर्ज 1-वर्षीय औसत (₹${history.periodAvgInr}/क्विंटल) से अधिक है। केवल जानकारी हेतु।`,
            mr: `ताजा सत्यापित सरासरी दर (₹${history.latestModalInr}/क्विंटल) नोंदवलेल्या 1-वर्षाच्या सरासरीपेक्षा (₹${history.periodAvgInr}/क्विंटल) जास्त आहे. केवळ माहितीसाठी.`,
          }
        : history.signal === 'compare_nearby_markets'
        ? {
            en: `Latest verified modal price (₹${history.latestModalInr}/qtl) is below the recorded 1-year average (₹${history.periodAvgInr}/qtl). Compare net realization nearby.`,
            hi: `नवीनतम सत्यापित भाव (₹${history.latestModalInr}/क्विंटल) 1-वर्षीय औसत (₹${history.periodAvgInr}/क्विंटल) से कम है। नजदीकी मंडियों की तुलना करें।`,
            mr: `ताजा सत्यापित दर (₹${history.latestModalInr}/क्विंटल) 1-वर्षाच्या सरासरीपेक्षा (₹${history.periodAvgInr}/क्विंटल) कमी आहे. जवळच्या बाजारांची तुलना करा.`,
          }
        : history.signal === 'monitor_market'
        ? {
            en: `Recorded modal price (₹${history.latestModalInr}/qtl) is tracking close to the 1-year average (₹${history.periodAvgInr}/qtl).`,
            hi: `दर्ज भाव (₹${history.latestModalInr}/क्विंटल) 1-वर्षीय औसत (₹${history.periodAvgInr}/क्विंटल) के करीब है।`,
            mr: `नोंदवलेला दर (₹${history.latestModalInr}/क्विंटल) 1-वर्षाच्या सरासरीच्या (₹${history.periodAvgInr}/क्विंटल) जवळ आहे.`,
          }
        : {
            en: 'Qualitative seasonal guidance only — import or sync verified mandi records to compute quantitative price indicators.',
            hi: 'केवल गुणात्मक मौसमी मार्गदर्शन — संख्यात्मक संकेतकों के लिए सत्यापित मंडी रिकॉर्ड आयात या सिंक करें।',
            mr: 'केवळ गुणात्मक हंगामी मार्गदर्शन — संख्यात्मक संकेतांसाठी सत्यापित बाजार नोंदी आयात किंवा सिंक करा.',
          };

    return {
      ...item,
      signal: history.signal,
      signalBasis,
      verifiedRecordsCount: history.stats.tradingDates,
      latestModalInr: history.latestModalInr,
    };
  });
}
