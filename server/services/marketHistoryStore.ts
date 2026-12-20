import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getFirebaseConfig } from '../middleware/adminAuth.ts';
import type {
  MarketSourceId,
  MonthlyAggregateRecord,
  NormalizedMarketObservation,
} from './marketSources/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const STORE_DIR = path.resolve(__dirname, '../../data');
const STORE_PATH = path.join(STORE_DIR, 'market_history_store.json');
const MAX_DAILY_RECORDS = 50_000;
const MAX_SYNC_LOGS = 80;

export interface MarketSyncLogEntry {
  logId: string;
  source: string;
  status: 'success' | 'not_configured' | 'auth_required' | 'failed';
  recordsFetched: number;
  recordsStored: number;
  recordsUpdated: number;
  duplicatesSkipped: number;
  sourcePublicationDate: string | null;
  message: string;
  timestamp: string;
}

export interface MarketStoreMeta {
  lastSyncAt: string | null;
  lastSuccessfulSyncAt: string | null;
  latestSourcePublicationDate: string | null;
  latestMarketObservationDate: string | null;
  correctionsApplied: number;
  totalSyncRuns: number;
  firestoreLastReadAt: string | null;
  firestoreLastWriteAt: string | null;
}

interface PersistedStoreShape {
  version: 2;
  meta: MarketStoreMeta;
  dailyObservations: Record<string, NormalizedMarketObservation>;
  monthlyAggregates: Record<string, MonthlyAggregateRecord>;
  syncLogs: MarketSyncLogEntry[];
}

export interface UpsertOutcome {
  inserted: number;
  updated: number;
  duplicatesSkipped: number;
  totalDaily: number;
  totalMonthly: number;
  latestMarketObservationDate: string | null;
  latestSourcePublicationDate: string | null;
}

type FirestoreValue =
  | { stringValue: string }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { timestampValue: string }
  | { nullValue: null };

let storeLoaded = false;
let firestoreHydrationStarted = false;

const state: PersistedStoreShape = {
  version: 2,
  meta: {
    lastSyncAt: null,
    lastSuccessfulSyncAt: null,
    latestSourcePublicationDate: null,
    latestMarketObservationDate: null,
    correctionsApplied: 0,
    totalSyncRuns: 0,
    firestoreLastReadAt: null,
    firestoreLastWriteAt: null,
  },
  dailyObservations: {},
  monthlyAggregates: {},
  syncLogs: [],
};

function ensureStoreLoaded() {
  if (storeLoaded) return;
  storeLoaded = true;
  try {
    if (!fs.existsSync(STORE_PATH)) return;
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedStoreShape>;
    if (parsed && typeof parsed === 'object') {
      if (parsed.dailyObservations && typeof parsed.dailyObservations === 'object') {
        state.dailyObservations = parsed.dailyObservations;
      }
      if (parsed.monthlyAggregates && typeof parsed.monthlyAggregates === 'object') {
        state.monthlyAggregates = parsed.monthlyAggregates;
      }
      if (Array.isArray(parsed.syncLogs)) {
        state.syncLogs = parsed.syncLogs.slice(0, MAX_SYNC_LOGS);
      }
      if (parsed.meta && typeof parsed.meta === 'object') {
        state.meta = {
          ...state.meta,
          ...parsed.meta,
        };
      }
      recomputeLatestObservationDate();
      // Keep monthly aggregates strictly synced from daily observations
      if (
        Object.keys(state.dailyObservations).length > 0 &&
        Object.keys(state.monthlyAggregates).length === 0
      ) {
        rebuildMonthlyAggregates();
      }
    }
  } catch {
    // Keep clean in-memory state if disk snapshot is corrupted
  }
}

function writeStoreAtomically() {
  try {
    fs.mkdirSync(STORE_DIR, { recursive: true });
    const tmpPath = `${STORE_PATH}.tmp.${process.pid}.${Date.now()}`;
    fs.writeFileSync(tmpPath, JSON.stringify(state), 'utf-8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch {
    // Non-fatal in read-only sandboxes; in-memory state still serves requests
  }
}

function recomputeLatestObservationDate() {
  let maxDate: string | null = null;
  for (const obs of Object.values(state.dailyObservations)) {
    if (obs.observationDate && (!maxDate || obs.observationDate > maxDate)) {
      maxDate = obs.observationDate;
    }
  }
  state.meta.latestMarketObservationDate = maxDate;
}

function buildMonthlyAggregateId(parts: {
  commodity: string;
  state: string;
  district: string;
  mandi: string;
  month: string;
}): string {
  const raw = [
    parts.state.toLowerCase().trim(),
    parts.district.toLowerCase().trim(),
    parts.mandi.toLowerCase().trim(),
    parts.commodity.toLowerCase().trim(),
    parts.month.trim(),
  ].join('|');
  return `m_${crypto.createHash('sha256').update(raw).digest('hex').slice(0, 22)}`;
}

/**
 * Rebuilds monthly aggregates STRICTLY separately from daily observations.
 * Daily records remain untouched in `dailyObservations`; monthly summaries live
 * in `monthlyAggregates` with `granularity: 'monthly'`.
 */
export function rebuildMonthlyAggregates(): number {
  const groups = new Map<
    string,
    {
      commodity: string;
      state: string;
      district: string;
      mandi: string;
      month: string;
      sources: Set<MarketSourceId>;
      sourceNames: Set<string>;
      modals: number[];
      mins: number[];
      maxs: number[];
      arrivals: number[];
    }
  >();

  for (const obs of Object.values(state.dailyObservations)) {
    if (obs.granularity !== 'daily' || !obs.observationDate || obs.observationDate.length < 7) {
      continue;
    }
    const month = obs.observationDate.slice(0, 7);
    const id = buildMonthlyAggregateId({
      commodity: obs.commodity,
      state: obs.state,
      district: obs.district,
      mandi: obs.mandi,
      month,
    });
    let g = groups.get(id);
    if (!g) {
      g = {
        commodity: obs.commodity,
        state: obs.state,
        district: obs.district,
        mandi: obs.mandi,
        month,
        sources: new Set(),
        sourceNames: new Set(),
        modals: [],
        mins: [],
        maxs: [],
        arrivals: [],
      };
      groups.set(id, g);
    }
    g.sources.add(obs.sourceId);
    g.sourceNames.add(obs.sourceName);
    g.modals.push(obs.modalPriceInr);
    g.mins.push(obs.minPriceInr ?? obs.modalPriceInr);
    g.maxs.push(obs.maxPriceInr ?? obs.modalPriceInr);
    if (obs.arrivalQuantityTonnes !== null && Number.isFinite(obs.arrivalQuantityTonnes)) {
      g.arrivals.push(obs.arrivalQuantityTonnes);
    }
  }

  const nowIso = new Date().toISOString();
  const nextAggs: Record<string, MonthlyAggregateRecord> = {};
  for (const [id, g] of groups.entries()) {
    const avgModal = Math.round(g.modals.reduce((s, v) => s + v, 0) / g.modals.length);
    const minP = Math.min(...g.mins);
    const maxP = Math.max(...g.maxs);
    const totalArrival =
      g.arrivals.length > 0
        ? Number(g.arrivals.reduce((s, v) => s + v, 0).toFixed(2))
        : null;
    const onlySource = g.sources.size === 1 ? Array.from(g.sources)[0] : 'aggregated_multi';
    const sourceName =
      g.sourceNames.size === 1
        ? Array.from(g.sourceNames)[0]
        : Array.from(g.sourceNames).join(' + ');

    nextAggs[id] = {
      id,
      sourceId: onlySource,
      sourceName,
      granularity: 'monthly',
      commodity: g.commodity,
      state: g.state,
      district: g.district,
      mandi: g.mandi,
      month: g.month,
      observationDate: `${g.month}-01`,
      avgModalPriceInr: avgModal,
      minPriceInr: minP,
      maxPriceInr: maxP,
      totalArrivalTonnes: totalArrival,
      dailySampleCount: g.modals.length,
      standardizedUnit: 'INR/quintal',
      updatedAt: nowIso,
    };
  }

  state.monthlyAggregates = nextAggs;
  return Object.keys(nextAggs).length;
}

function trimDailyStoreIfHuge() {
  const keys = Object.keys(state.dailyObservations);
  if (keys.length <= MAX_DAILY_RECORDS) return;
  const sorted = Object.values(state.dailyObservations).sort((a, b) =>
    b.observationDate.localeCompare(a.observationDate)
  );
  const kept: Record<string, NormalizedMarketObservation> = {};
  for (const item of sorted.slice(0, MAX_DAILY_RECORDS)) {
    kept[item.id] = item;
  }
  state.dailyObservations = kept;
}

/**
 * Non-destructive upsert:
 * - Never deletes prior observations on empty or failed fetches.
 * - Deduplicates by deterministic observation ID (source + location + commodity + variety + date).
 * - Updates existing observation ONLY when source publishes a corrected price or arrival value.
 * - Tracks 3 distinct timestamps: lastSyncAt, latestSourcePublicationDate, latestMarketObservationDate.
 */
export function upsertObservations(
  observations: NormalizedMarketObservation[],
  options?: {
    sourcePublicationDate?: string | null;
    markSyncSuccess?: boolean;
    persist?: boolean;
  }
): UpsertOutcome {
  ensureStoreLoaded();
  const nowIso = new Date().toISOString();
  let inserted = 0;
  let updated = 0;
  let duplicatesSkipped = 0;

  for (const obs of observations) {
    if (!obs || !obs.id || !obs.observationDate || !Number.isFinite(obs.modalPriceInr) || obs.modalPriceInr <= 0) {
      continue;
    }

    const existing = state.dailyObservations[obs.id];
    if (!existing) {
      state.dailyObservations[obs.id] = obs;
      inserted += 1;
      continue;
    }

    // Update existing row ONLY if source published a numerical correction
    const priceChanged =
      existing.modalPriceInr !== obs.modalPriceInr ||
      existing.minPriceInr !== obs.minPriceInr ||
      existing.maxPriceInr !== obs.maxPriceInr;
    const arrivalChanged =
      obs.arrivalQuantityTonnes !== null &&
      existing.arrivalQuantityTonnes !== obs.arrivalQuantityTonnes;
    const pubDateNewer = Boolean(
      obs.sourcePublicationDate &&
        (!existing.sourcePublicationDate || obs.sourcePublicationDate > existing.sourcePublicationDate)
    );

    if (priceChanged || arrivalChanged || (pubDateNewer && existing.sourcePublicationDate !== obs.sourcePublicationDate)) {
      if (priceChanged || arrivalChanged) {
        state.meta.correctionsApplied += 1;
        updated += 1;
      } else {
        duplicatesSkipped += 1;
      }
      state.dailyObservations[obs.id] = {
        ...existing,
        minPriceInr: obs.minPriceInr ?? existing.minPriceInr,
        maxPriceInr: obs.maxPriceInr ?? existing.maxPriceInr,
        modalPriceInr: obs.modalPriceInr,
        arrivalQuantityTonnes: obs.arrivalQuantityTonnes ?? existing.arrivalQuantityTonnes,
        sourcePublicationDate: obs.sourcePublicationDate || existing.sourcePublicationDate,
        updatedAt: nowIso,
      };
    } else {
      duplicatesSkipped += 1;
    }
  }

  trimDailyStoreIfHuge();
  if (inserted > 0 || updated > 0) {
    rebuildMonthlyAggregates();
  }
  recomputeLatestObservationDate();

  state.meta.lastSyncAt = nowIso;
  if (options?.markSyncSuccess) {
    state.meta.lastSuccessfulSyncAt = nowIso;
    state.meta.totalSyncRuns += 1;
  }
  if (
    options?.sourcePublicationDate &&
    (!state.meta.latestSourcePublicationDate ||
      options.sourcePublicationDate > state.meta.latestSourcePublicationDate)
  ) {
    state.meta.latestSourcePublicationDate = options.sourcePublicationDate;
  }

  if (options?.persist !== false) {
    writeStoreAtomically();
  }

  return {
    inserted,
    updated,
    duplicatesSkipped,
    totalDaily: Object.keys(state.dailyObservations).length,
    totalMonthly: Object.keys(state.monthlyAggregates).length,
    latestMarketObservationDate: state.meta.latestMarketObservationDate,
    latestSourcePublicationDate: state.meta.latestSourcePublicationDate,
  };
}

export function recordSyncAttempt(entry: MarketSyncLogEntry) {
  ensureStoreLoaded();
  state.meta.lastSyncAt = entry.timestamp;
  if (entry.status === 'success') {
    state.meta.lastSuccessfulSyncAt = entry.timestamp;
    if (
      entry.sourcePublicationDate &&
      (!state.meta.latestSourcePublicationDate ||
        entry.sourcePublicationDate > state.meta.latestSourcePublicationDate)
    ) {
      state.meta.latestSourcePublicationDate = entry.sourcePublicationDate;
    }
  }
  state.syncLogs.unshift(entry);
  if (state.syncLogs.length > MAX_SYNC_LOGS) {
    state.syncLogs.length = MAX_SYNC_LOGS;
  }
  writeStoreAtomically();
}

export function getAllDailyObservations(): NormalizedMarketObservation[] {
  ensureStoreLoaded();
  return Object.values(state.dailyObservations);
}

export function getAllMonthlyAggregates(): MonthlyAggregateRecord[] {
  ensureStoreLoaded();
  return Object.values(state.monthlyAggregates);
}

export function getStoreMeta(): MarketStoreMeta {
  ensureStoreLoaded();
  return { ...state.meta };
}

export function getStoreSyncLogs(limit = 20): MarketSyncLogEntry[] {
  ensureStoreLoaded();
  return state.syncLogs.slice(0, Math.max(1, Math.min(MAX_SYNC_LOGS, limit)));
}

export function getRecordCountsBySource(): Record<string, number> {
  ensureStoreLoaded();
  const counts: Record<string, number> = {};
  for (const obs of Object.values(state.dailyObservations)) {
    counts[obs.sourceId] = (counts[obs.sourceId] || 0) + 1;
  }
  return counts;
}

function decodeFsValue(val: FirestoreValue | undefined): unknown {
  if (!val) return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return val.doubleValue;
  if ('timestampValue' in val) return val.timestampValue;
  if ('nullValue' in val) return null;
  return undefined;
}

function encodeFsString(v: string | null | undefined): FirestoreValue {
  if (v === null || v === undefined) return { nullValue: null };
  return { stringValue: String(v).slice(0, 300) };
}

function encodeFsNumber(v: number | null | undefined): FirestoreValue {
  if (v === null || v === undefined || !Number.isFinite(v)) return { nullValue: null };
  return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
}

/**
 * Reads existing public `market_prices` documents from Firestore via `documents:runQuery`
 * (verified live HTTP 200; direct GET returns 403 in this project config).
 * Merges non-destructively into local store.
 */
export async function hydrateFromFirestorePublicQuery(): Promise<number> {
  ensureStoreLoaded();
  try {
    const cfg = getFirebaseConfig();
    const dbId = cfg.firestoreDatabaseId || '(default)';
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(dbId)}/documents:runQuery`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'market_prices' }],
          limit: 1000,
        },
      }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!resp.ok) return 0;

    const rows = (await resp.json()) as Array<{
      document?: { name?: string; fields?: Record<string, FirestoreValue> };
    }>;

    const loaded: NormalizedMarketObservation[] = [];
    for (const row of rows) {
      const fields = row.document?.fields;
      if (!fields) continue;
      const d: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(fields)) d[k] = decodeFsValue(v);

      const id = String(d.id || '').trim();
      const commodity = String(d.commodity || '').trim();
      const st = String(d.state || '').trim();
      const district = String(d.district || '').trim();
      const mandi = String(d.mandi || '').trim();
      const observationDate = String(d.observationDate || d.arrivalDate || '').trim();
      const modalPriceInr = Number(d.modalPriceInr);

      if (!id || !commodity || !st || !district || !mandi || !observationDate || !Number.isFinite(modalPriceInr) || modalPriceInr <= 0) {
        continue;
      }

      const rawSourceId = String(d.sourceId || 'agmarknet_data_gov');
      const sourceId: MarketSourceId =
        rawSourceId === 'ceda_ashoka' ||
        rawSourceId === 'enam_portal' ||
        rawSourceId === 'admin_verified'
          ? rawSourceId
          : 'agmarknet_data_gov';

      loaded.push({
        id,
        sourceId,
        sourceName: String(d.sourceName || d.source || 'AGMARKNET (data.gov.in)'),
        granularity: d.granularity === 'monthly' ? 'monthly' : 'daily',
        commodity,
        originalCommodity: d.originalCommodity ? String(d.originalCommodity) : undefined,
        variety: d.variety ? String(d.variety) : undefined,
        grade: d.grade ? String(d.grade) : undefined,
        state: st,
        district,
        mandi,
        observationDate,
        minPriceInr: Number.isFinite(Number(d.minPriceInr)) ? Number(d.minPriceInr) : null,
        maxPriceInr: Number.isFinite(Number(d.maxPriceInr)) ? Number(d.maxPriceInr) : null,
        modalPriceInr,
        arrivalQuantityTonnes: Number.isFinite(Number(d.arrivalQuantityTonnes))
          ? Number(d.arrivalQuantityTonnes)
          : null,
        originalUnit: String(d.originalUnit || 'Rs./Quintal'),
        standardizedUnit: 'INR/quintal',
        sourcePublicationDate: d.sourcePublicationDate ? String(d.sourcePublicationDate) : null,
        retrievedAt: String(d.retrievedAt || d.fetchedAt || new Date().toISOString()),
        updatedAt: String(d.updatedAt || d.fetchedAt || new Date().toISOString()),
      });
    }

    state.meta.firestoreLastReadAt = new Date().toISOString();
    if (loaded.length > 0) {
      const outcome = upsertObservations(loaded, { persist: true });
      return outcome.inserted + outcome.updated;
    }
    return 0;
  } catch {
    return 0;
  }
}

export function triggerInitialStoreHydration() {
  ensureStoreLoaded();
  if (firestoreHydrationStarted) return;
  firestoreHydrationStarted = true;
  hydrateFromFirestorePublicQuery().catch(() => undefined);
}

/**
 * Persists daily observations and monthly aggregates to Firestore using a verified
 * Super Admin Bearer idToken (necessary because GOOGLE_APPLICATION_CREDENTIALS is unset in dev).
 * Writes in safe chunks of up to 200 documents per `documents:commit` call.
 */
export async function persistToFirestoreWithAdminToken(
  idToken: string,
  observations: NormalizedMarketObservation[],
  aggregates: MonthlyAggregateRecord[]
): Promise<{ dailyWritten: number; monthlyWritten: number; error?: string }> {
  if (!idToken) return { dailyWritten: 0, monthlyWritten: 0, error: 'Missing admin token' };

  const cfg = getFirebaseConfig();
  const dbId = cfg.firestoreDatabaseId || '(default)';
  const commitUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(dbId)}/documents:commit`;

  const commitBatch = async (writes: Array<Record<string, unknown>>): Promise<boolean> => {
    const resp = await fetch(commitUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ writes }),
      signal: AbortSignal.timeout(15_000),
    });
    return resp.ok;
  };

  let dailyWritten = 0;
  let monthlyWritten = 0;
  try {
    const dailyWrites = observations.slice(0, 600).map((obs) => ({
      update: {
        name: `projects/${cfg.projectId}/databases/${dbId}/documents/market_prices/${obs.id}`,
        fields: {
          id: encodeFsString(obs.id),
          sourceId: encodeFsString(obs.sourceId),
          sourceName: encodeFsString(obs.sourceName),
          source: encodeFsString(obs.sourceName),
          granularity: encodeFsString(obs.granularity),
          commodity: encodeFsString(obs.commodity),
          originalCommodity: encodeFsString(obs.originalCommodity ?? null),
          variety: encodeFsString(obs.variety ?? null),
          grade: encodeFsString(obs.grade ?? null),
          state: encodeFsString(obs.state),
          district: encodeFsString(obs.district),
          mandi: encodeFsString(obs.mandi),
          observationDate: encodeFsString(obs.observationDate),
          arrivalDate: encodeFsString(obs.observationDate),
          minPriceInr: encodeFsNumber(obs.minPriceInr),
          maxPriceInr: encodeFsNumber(obs.maxPriceInr),
          modalPriceInr: encodeFsNumber(obs.modalPriceInr),
          arrivalQuantityTonnes: encodeFsNumber(obs.arrivalQuantityTonnes),
          originalUnit: encodeFsString(obs.originalUnit),
          standardizedUnit: encodeFsString('INR/quintal'),
          unit: encodeFsString('INR / Quintal'),
          sourcePublicationDate: encodeFsString(obs.sourcePublicationDate),
          retrievedAt: encodeFsString(obs.retrievedAt),
          updatedAt: encodeFsString(obs.updatedAt),
        },
      },
    }));

    for (let i = 0; i < dailyWrites.length; i += 200) {
      const slice = dailyWrites.slice(i, i + 200);
      const ok = await commitBatch(slice);
      if (ok) dailyWritten += slice.length;
    }

    const monthlyWrites = aggregates.slice(0, 400).map((agg) => ({
      update: {
        name: `projects/${cfg.projectId}/databases/${dbId}/documents/market_monthly_aggregates/${agg.id}`,
        fields: {
          id: encodeFsString(agg.id),
          sourceId: encodeFsString(agg.sourceId),
          sourceName: encodeFsString(agg.sourceName),
          granularity: encodeFsString('monthly'),
          commodity: encodeFsString(agg.commodity),
          state: encodeFsString(agg.state),
          district: encodeFsString(agg.district),
          mandi: encodeFsString(agg.mandi),
          month: encodeFsString(agg.month),
          observationDate: encodeFsString(agg.observationDate),
          avgModalPriceInr: encodeFsNumber(agg.avgModalPriceInr),
          minPriceInr: encodeFsNumber(agg.minPriceInr),
          maxPriceInr: encodeFsNumber(agg.maxPriceInr),
          totalArrivalTonnes: encodeFsNumber(agg.totalArrivalTonnes),
          dailySampleCount: encodeFsNumber(agg.dailySampleCount),
          standardizedUnit: encodeFsString('INR/quintal'),
          updatedAt: encodeFsString(agg.updatedAt),
        },
      },
    }));

    for (let i = 0; i < monthlyWrites.length; i += 200) {
      const slice = monthlyWrites.slice(i, i + 200);
      const ok = await commitBatch(slice);
      if (ok) monthlyWritten += slice.length;
    }

    if (dailyWritten > 0 || monthlyWritten > 0) {
      state.meta.firestoreLastWriteAt = new Date().toISOString();
      writeStoreAtomically();
    }
    return { dailyWritten, monthlyWritten };
  } catch (err) {
    return {
      dailyWritten,
      monthlyWritten,
      error: err instanceof Error ? err.message : 'Firestore commit failed',
    };
  }
}
