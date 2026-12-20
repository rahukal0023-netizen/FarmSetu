import {
  buildSellingIntelligenceProfiles,
  computeMarketAnalytics,
  computeMarketComparisons,
  type MarketComparisonRow,
  type MarketCoveragePeriod,
  type MarketHistoryPoint,
  type MarketHistoryStats,
  type MarketOutlookSummary,
  type MarketRangeKey,
  type MarketSeasonalityPoint,
  type SellingIntelligenceProfile,
  type SellingSignal,
} from './marketAnalyticsEngine.ts';
import {
  getAllDailyObservations,
  getAllMonthlyAggregates,
  getRecordCountsBySource,
  getStoreMeta,
  getStoreSyncLogs,
  persistToFirestoreWithAdminToken,
  recordSyncAttempt,
  triggerInitialStoreHydration,
  upsertObservations,
  type MarketSyncLogEntry,
} from './marketHistoryStore.ts';
import {
  AGMARKNET_RESOURCE_ID,
  buildObservationId,
  fetchAgmarknetObservations,
  getAgmarknetSourceHealth,
  hasCustomDataGovKey,
} from './marketSources/agmarknetAdapter.ts';
import {
  fetchCedaHistoricalObservations,
  getCedaSourceHealth,
  hasCedaApiKey,
} from './marketSources/cedaAdapter.ts';
import type {
  MarketSourceHealth,
  NormalizedMarketObservation,
  SourceFetchResult,
} from './marketSources/types.ts';

export type {
  MarketComparisonRow,
  MarketCoveragePeriod,
  MarketHistoryPoint,
  MarketHistoryStats,
  MarketOutlookSummary,
  MarketRangeKey,
  MarketSeasonalityPoint,
  MarketSyncLogEntry,
  SellingIntelligenceProfile,
  SellingSignal,
};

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
  arrivalQuantityTonnes: number | null;
  unit: string;
  standardizedUnit: 'INR/quintal';
  arrivalDate: string;
  observationDate: string;
  granularity: 'daily' | 'monthly';
  source: string;
  sourceId: string;
  sourcePublicationDate: string | null;
  dataStatus: 'live' | 'cached' | 'historical';
  fetchedAt: string;
}

export interface MarketSyncStatus {
  configured: boolean;
  provider: string;
  resourceId: string;
  status: 'live' | 'public_sample' | 'not_configured' | 'cached' | 'error';
  message: string;
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  lastSyncAt: string | null;
  latestSourcePublicationDate: string | null;
  latestMarketObservationDate: string | null;
  freshnessMinutes: number;
  recordCount: number;
  dailyCount: number;
  monthlyCount: number;
  correctionsApplied: number;
  lastError: string | null;
  sources: MarketSourceHealth[];
}

const DAILY_FRESHNESS_MINUTES = 24 * 60;

export { triggerInitialStoreHydration };

export function isDataGovConfigured(): boolean {
  return hasCustomDataGovKey();
}

export function isAnyMarketSourceReady(): boolean {
  return true; // AGMARKNET resource ...0070 works via official public sample key or DATA_GOV_IN_API_KEY
}

function toPublicPriceRecord(obs: NormalizedMarketObservation): MarketPriceRecord {
  const ageMs = Date.now() - new Date(obs.retrievedAt).getTime();
  const dataStatus: MarketPriceRecord['dataStatus'] =
    ageMs <= DAILY_FRESHNESS_MINUTES * 60 * 1000
      ? 'live'
      : obs.sourceId === 'ceda_ashoka' || obs.sourceId === 'admin_verified'
      ? 'historical'
      : 'cached';
  return {
    id: obs.id,
    commodity: obs.commodity,
    variety: obs.variety,
    grade: obs.grade,
    state: obs.state,
    district: obs.district,
    mandi: obs.mandi,
    minPriceInr: obs.minPriceInr ?? obs.modalPriceInr,
    maxPriceInr: obs.maxPriceInr ?? obs.modalPriceInr,
    modalPriceInr: obs.modalPriceInr,
    arrivalQuantityTonnes: obs.arrivalQuantityTonnes,
    unit: 'INR / Quintal',
    standardizedUnit: 'INR/quintal',
    arrivalDate: obs.observationDate,
    observationDate: obs.observationDate,
    granularity: obs.granularity,
    source: obs.sourceName,
    sourceId: obs.sourceId,
    sourcePublicationDate: obs.sourcePublicationDate,
    dataStatus,
    fetchedAt: obs.retrievedAt,
  };
}

function normalizeDateString(input: string): string | null {
  const trimmed = input.trim();
  const dmy = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  const ymd = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymd) return `${ymd[1]}-${ymd[2]}-${ymd[3]}`;
  return null;
}

function parsePriceNumber(val: unknown): number | null {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0 || n > 1_000_000) return null;
  return Math.round(n);
}

export function getAllMarketSourcesHealth(): MarketSourceHealth[] {
  const counts = getRecordCountsBySource();
  return [
    getAgmarknetSourceHealth(counts['agmarknet_data_gov'] || 0),
    getCedaSourceHealth(counts['ceda_ashoka'] || 0),
    {
      id: 'admin_verified',
      name: 'Admin Verified Historical Imports',
      docsUrl: 'https://agmarknet.gov.in/',
      accessMode: 'manual_import',
      status: (counts['admin_verified'] || 0) > 0 ? 'available' : 'not_configured',
      configured: true,
      requiresKey: false,
      envVarName: null,
      message:
        (counts['admin_verified'] || 0) > 0
          ? `${counts['admin_verified']} admin-verified historical records stored.`
          : 'Super Admin JSON import channel ready for verified AGMARKNET/APMC exports.',
      lastAttemptAt: null,
      lastSuccessAt: null,
      latestSourcePublicationDate: null,
      lastHttpStatus: null,
      lastError: null,
      recordCount: counts['admin_verified'] || 0,
    },
  ];
}

export function getMarketSyncStatus(): MarketSyncStatus {
  const meta = getStoreMeta();
  const dailyCount = getAllDailyObservations().length;
  const monthlyCount = getAllMonthlyAggregates().length;
  const sources = getAllMarketSourcesHealth();
  const customKey = hasCustomDataGovKey();
  const cedaKey = hasCedaApiKey();
  const agm = sources.find((s) => s.id === 'agmarknet_data_gov');

  let status: MarketSyncStatus['status'] = 'not_configured';
  let message =
    'Official AGMARKNET feed (resource 9ef84268-d588-465a-a308-a864a43d0070) is ready for daily sync.';

  if (dailyCount > 0) {
    if (customKey || cedaKey) {
      status = 'live';
      message = `Connected with full API access (${dailyCount} daily observations, ${monthlyCount} monthly aggregates).`;
    } else {
      status = 'public_sample';
      message = `Showing ${dailyCount} verified daily records from AGMARKNET (resource ...0070 public access). Set DATA_GOV_IN_API_KEY or CEDA_API_KEY for full multi-year coverage.`;
    }
  } else if (agm?.lastError) {
    status = 'error';
    message = `Market sync error: ${agm.lastError}`;
  }

  return {
    configured: customKey || cedaKey,
    provider: 'AGMARKNET (data.gov.in) + CEDA (optional)',
    resourceId: AGMARKNET_RESOURCE_ID,
    status,
    message,
    lastAttemptAt: agm?.lastAttemptAt || meta.lastSyncAt,
    lastSuccessAt: meta.lastSuccessfulSyncAt,
    lastSyncAt: meta.lastSyncAt,
    latestSourcePublicationDate: meta.latestSourcePublicationDate,
    latestMarketObservationDate: meta.latestMarketObservationDate,
    freshnessMinutes: DAILY_FRESHNESS_MINUTES,
    recordCount: dailyCount,
    dailyCount,
    monthlyCount,
    correctionsApplied: meta.correctionsApplied,
    lastError: agm?.lastError || null,
    sources,
  };
}

export function getMarketSyncLogs(limit = 20): MarketSyncLogEntry[] {
  return getStoreSyncLogs(limit);
}

export function getMarketMetadata() {
  const all = getAllDailyObservations();
  const commodities = Array.from(new Set(all.map((r) => r.commodity))).sort();
  const states = Array.from(new Set(all.map((r) => r.state))).sort();
  const districtsByState: Record<string, string[]> = {};
  const mandisByDistrict: Record<string, string[]> = {};

  for (const r of all) {
    if (!districtsByState[r.state]) districtsByState[r.state] = [];
    if (!districtsByState[r.state].includes(r.district)) {
      districtsByState[r.state].push(r.district);
    }
    const dKey = `${r.state}::${r.district}`;
    if (!mandisByDistrict[dKey]) mandisByDistrict[dKey] = [];
    if (!mandisByDistrict[dKey].includes(r.mandi)) {
      mandisByDistrict[dKey].push(r.mandi);
    }
  }

  for (const k of Object.keys(districtsByState)) districtsByState[k].sort();
  for (const k of Object.keys(mandisByDistrict)) mandisByDistrict[k].sort();

  const meta = getStoreMeta();
  const dates = all.map((r) => r.observationDate).sort();

  return {
    commodities,
    states,
    districtsByState,
    mandisByDistrict,
    coverage: {
      earliestDate: dates[0] ?? null,
      latestDate: dates[dates.length - 1] ?? null,
      distinctDates: new Set(dates).size,
      totalDailyRecords: all.length,
      totalMonthlyAggregates: getAllMonthlyAggregates().length,
    },
    timestamps: {
      lastSyncAt: meta.lastSyncAt,
      lastSuccessfulSyncAt: meta.lastSuccessfulSyncAt,
      latestSourcePublicationDate: meta.latestSourcePublicationDate,
      latestMarketObservationDate: meta.latestMarketObservationDate,
    },
    sources: getAllMarketSourcesHealth(),
  };
}

/**
 * Runs all configured market source adapters non-destructively (daily job + manual admin trigger).
 * - Never wipes previous history on failure or empty response.
 * - Updates existing records ONLY when a source publishes a correction.
 * - Optionally writes to Firestore using verified Super Admin Bearer idToken when supplied.
 */
export async function syncAllMarketSources(options?: {
  state?: string;
  limit?: number;
  adminIdToken?: string;
}): Promise<{
  results: SourceFetchResult[];
  inserted: number;
  updated: number;
  duplicatesSkipped: number;
  totalDaily: number;
  totalMonthly: number;
  firestoreWritten?: { dailyWritten: number; monthlyWritten: number; error?: string };
}> {
  const results = await Promise.all([
    fetchAgmarknetObservations({ state: options?.state || 'Maharashtra', limit: options?.limit }),
    fetchCedaHistoricalObservations({ stateName: options?.state || 'Maharashtra' }),
  ]);

  let totalInserted = 0;
  let totalUpdated = 0;
  let totalSkipped = 0;
  const allNewObs: NormalizedMarketObservation[] = [];

  for (const res of results) {
    const nowIso = new Date().toISOString();
    if (res.status === 'success' && res.observations.length > 0) {
      const outcome = upsertObservations(res.observations, {
        sourcePublicationDate: res.sourcePublicationDate,
        markSyncSuccess: true,
        persist: true,
      });
      totalInserted += outcome.inserted;
      totalUpdated += outcome.updated;
      totalSkipped += outcome.duplicatesSkipped;
      allNewObs.push(...res.observations);

      recordSyncAttempt({
        logId: `msync_${Date.now()}_${res.sourceId}`,
        source: res.sourceName,
        status: 'success',
        recordsFetched: res.recordsFetched,
        recordsStored: outcome.inserted,
        recordsUpdated: outcome.updated,
        duplicatesSkipped: outcome.duplicatesSkipped,
        sourcePublicationDate: res.sourcePublicationDate,
        message: res.message,
        timestamp: nowIso,
      });
    } else {
      recordSyncAttempt({
        logId: `msync_${Date.now()}_${res.sourceId}`,
        source: res.sourceName,
        status: res.status,
        recordsFetched: res.recordsFetched,
        recordsStored: 0,
        recordsUpdated: 0,
        duplicatesSkipped: 0,
        sourcePublicationDate: res.sourcePublicationDate,
        message: res.message,
        timestamp: nowIso,
      });
    }
  }

  let firestoreWritten: { dailyWritten: number; monthlyWritten: number; error?: string } | undefined;
  if (options?.adminIdToken && allNewObs.length > 0) {
    firestoreWritten = await persistToFirestoreWithAdminToken(
      options.adminIdToken,
      allNewObs,
      getAllMonthlyAggregates()
    );
  }

  return {
    results,
    inserted: totalInserted,
    updated: totalUpdated,
    duplicatesSkipped: totalSkipped,
    totalDaily: getAllDailyObservations().length,
    totalMonthly: getAllMonthlyAggregates().length,
    firestoreWritten,
  };
}

export async function syncAgmarknetMarketPrices(options?: {
  state?: string;
  limit?: number;
  adminIdToken?: string;
}): Promise<MarketSyncLogEntry> {
  const outcome = await syncAllMarketSources(options);
  const logs = getStoreSyncLogs(1);
  if (logs[0]) return logs[0];
  return {
    logId: `msync_${Date.now()}`,
    source: 'AGMARKNET (data.gov.in)',
    status: outcome.inserted + outcome.updated + outcome.duplicatesSkipped > 0 ? 'success' : 'failed',
    recordsFetched: outcome.inserted + outcome.updated + outcome.duplicatesSkipped,
    recordsStored: outcome.inserted,
    recordsUpdated: outcome.updated,
    duplicatesSkipped: outcome.duplicatesSkipped,
    sourcePublicationDate: getStoreMeta().latestSourcePublicationDate,
    message: `Stored ${outcome.inserted} new, updated ${outcome.updated}, skipped ${outcome.duplicatesSkipped}.`,
    timestamp: new Date().toISOString(),
  };
}

export async function importVerifiedMarketRecords(
  rawRecords: unknown[],
  sourceLabel = 'Admin Verified Entry',
  adminIdToken?: string
): Promise<{
  inserted: number;
  updated: number;
  duplicates: number;
  invalid: number;
  total: number;
  totalMonthly: number;
  firestoreWritten?: { dailyWritten: number; monthlyWritten: number; error?: string };
}> {
  const sourceId = sourceLabel.toLowerCase().includes('ceda')
    ? 'ceda_ashoka'
    : sourceLabel.toLowerCase().includes('enam')
    ? 'enam_portal'
    : sourceLabel.toLowerCase().includes('agmarknet')
    ? 'agmarknet_data_gov'
    : 'admin_verified';

  const normalizedName =
    sourceId === 'ceda_ashoka'
      ? 'CEDA Agri-Market API (Ashoka University)'
      : sourceId === 'enam_portal'
      ? 'eNAM Portal'
      : sourceId === 'agmarknet_data_gov'
      ? 'AGMARKNET (data.gov.in)'
      : 'Admin Verified Entry';

  const nowIso = new Date().toISOString();
  const validObs: NormalizedMarketObservation[] = [];
  let invalid = 0;

  for (const item of rawRecords.slice(0, 2000)) {
    if (!item || typeof item !== 'object') {
      invalid += 1;
      continue;
    }
    const raw = item as Record<string, unknown>;
    const commodity = String(raw.commodity || '').trim().slice(0, 80);
    const st = String(raw.state || '').trim().slice(0, 80);
    const district = String(raw.district || '').trim().slice(0, 80);
    const mandi = String(raw.mandi || raw.market || '').trim().slice(0, 100);
    const observationDate = normalizeDateString(
      String(raw.observationDate || raw.arrivalDate || raw.arrival_date || '')
    );
    const modalP = parsePriceNumber(raw.modalPriceInr ?? raw.modal_price);
    const minP = parsePriceNumber(raw.minPriceInr ?? raw.min_price);
    const maxP = parsePriceNumber(raw.maxPriceInr ?? raw.max_price);

    if (!commodity || !st || !district || !mandi || !observationDate || !modalP) {
      invalid += 1;
      continue;
    }

    const arrivalQtyRaw = Number(raw.arrivalQuantityTonnes ?? raw.arrival_quantity);
    const arrivalQuantityTonnes =
      Number.isFinite(arrivalQtyRaw) && arrivalQtyRaw >= 0 ? Number(arrivalQtyRaw.toFixed(2)) : null;
    const variety = raw.variety ? String(raw.variety).trim().slice(0, 60) : undefined;
    const grade = raw.grade ? String(raw.grade).trim().slice(0, 40) : undefined;

    validObs.push({
      id: buildObservationId({
        sourceId,
        commodity,
        state: st,
        district,
        mandi,
        variety,
        observationDate,
      }),
      sourceId,
      sourceName: normalizedName,
      granularity: raw.granularity === 'monthly' ? 'monthly' : 'daily',
      commodity,
      variety,
      grade,
      state: st,
      district,
      mandi,
      observationDate,
      minPriceInr: minP !== null ? Math.min(minP, modalP) : null,
      maxPriceInr: maxP !== null ? Math.max(maxP, modalP) : null,
      modalPriceInr: modalP,
      arrivalQuantityTonnes,
      originalUnit: String(raw.originalUnit || 'Rs./Quintal'),
      standardizedUnit: 'INR/quintal',
      sourcePublicationDate: raw.sourcePublicationDate ? String(raw.sourcePublicationDate) : observationDate,
      retrievedAt: nowIso,
      updatedAt: nowIso,
    });
  }

  const outcome = upsertObservations(validObs, {
    markSyncSuccess: validObs.length > 0,
    persist: true,
  });

  let firestoreWritten: { dailyWritten: number; monthlyWritten: number; error?: string } | undefined;
  if (adminIdToken && validObs.length > 0) {
    firestoreWritten = await persistToFirestoreWithAdminToken(
      adminIdToken,
      validObs,
      getAllMonthlyAggregates()
    );
  }

  recordSyncAttempt({
    logId: `mimp_${Date.now()}`,
    source: normalizedName,
    status: validObs.length > 0 ? 'success' : 'failed',
    recordsFetched: rawRecords.length,
    recordsStored: outcome.inserted,
    recordsUpdated: outcome.updated,
    duplicatesSkipped: outcome.duplicatesSkipped,
    sourcePublicationDate: outcome.latestSourcePublicationDate,
    message: `Imported ${outcome.inserted} new, updated ${outcome.updated}, skipped ${outcome.duplicatesSkipped}, rejected ${invalid}.`,
    timestamp: nowIso,
  });

  return {
    inserted: outcome.inserted,
    updated: outcome.updated,
    duplicates: outcome.duplicatesSkipped,
    invalid,
    total: outcome.totalDaily,
    totalMonthly: outcome.totalMonthly,
    firestoreWritten,
  };
}

export function queryMarketPrices(filters: {
  commodity?: string;
  state?: string;
  district?: string;
  mandi?: string;
  limit?: number;
}) {
  const all = getAllDailyObservations();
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
    .sort((a, b) => b.observationDate.localeCompare(a.observationDate) || a.mandi.localeCompare(b.mandi));

  const limit = Math.max(1, Math.min(250, filters.limit ?? 80));
  return {
    records: filtered.slice(0, limit).map(toPublicPriceRecord),
    totalMatched: filtered.length,
    commodities,
    states,
    districts,
    mandis,
  };
}

export function computeMarketHistory(params: {
  commodity: string;
  state?: string;
  district?: string;
  mandi?: string;
  range?: MarketRangeKey | string;
  days?: 7 | 30 | 90;
  granularity?: 'auto' | 'daily' | 'monthly';
}) {
  return computeMarketAnalytics({
    dailyObservations: getAllDailyObservations(),
    monthlyAggregates: getAllMonthlyAggregates(),
    ...params,
  });
}

export function compareMarketOptions(filters: {
  commodity?: string;
  state?: string;
  limit?: number;
}): MarketComparisonRow[] {
  return computeMarketComparisons(getAllDailyObservations(), filters);
}

export function getSellingIntelligenceProfiles(params?: {
  commodity?: string;
  state?: string;
}): SellingIntelligenceProfile[] {
  return buildSellingIntelligenceProfiles({
    dailyObservations: getAllDailyObservations(),
    monthlyAggregates: getAllMonthlyAggregates(),
    commodity: params?.commodity,
    state: params?.state,
  });
}
