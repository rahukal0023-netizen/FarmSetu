import crypto from 'crypto';
import type {
  MarketSourceHealth,
  NormalizedMarketObservation,
  SourceFetchResult,
} from './types.ts';

/**
 * Verified official Open Government Data (data.gov.in) resource ID for:
 * "Current Daily Price of Various Commodities from Various Markets (Mandi)" (AGMARKNET / DMI).
 * Note: The legacy resource ID ending in `...6703` returned "Meta not found" during live verification.
 */
export const AGMARKNET_RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070';

/**
 * Official public sample key published in data.gov.in API documentation for testing/open access.
 * It enforces a 10-record page size; when DATA_GOV_IN_API_KEY is configured, full pagination (up to 500/page) is used.
 */
const OGD_DOCUMENTED_SAMPLE_KEY =
  '579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b';

const PRIORITY_COMMODITIES = [
  'Onion',
  'Soyabean',
  'Cotton',
  'Tomato',
  'Wheat',
  'Bengal Gram(Gram)(Whole)',
  'Arhar (Tur/Red Gram)(Whole)',
  'Potato',
];

let lastAttemptAt: string | null = null;
let lastSuccessAt: string | null = null;
let latestSourcePublicationDate: string | null = null;
let lastHttpStatus: number | null = null;
let lastError: string | null = null;
let lastMessage =
  'Official AGMARKNET (data.gov.in) resource 9ef84268-d588-465a-a308-a864a43d0070 is ready.';

export function hasCustomDataGovKey(): boolean {
  const key = process.env.DATA_GOV_IN_API_KEY;
  return Boolean(key && key.trim().length > 10 && !key.startsWith('MY_'));
}

function normalizeCommodityName(raw: string): string {
  const clean = raw.trim().replace(/\s+/g, ' ');
  const lower = clean.toLowerCase();
  if (lower === 'soyabean' || lower === 'soybean') return 'Soybean';
  if (lower === 'bengal gram(gram)(whole)' || lower === 'bengal gram' || lower === 'chana') {
    return 'Chana (Bengal Gram)';
  }
  if (lower.startsWith('arhar') || lower.includes('tur/red gram')) return 'Tur (Pigeonpea)';
  return clean;
}

function normalizeDateString(input: string): string | null {
  const trimmed = input.trim();
  const dmy = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }
  const ymd = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymd) return `${ymd[1]}-${ymd[2]}-${ymd[3]}`;
  return null;
}

function parsePositivePrice(val: unknown): number | null {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0 || n > 1_000_000) return null;
  return Math.round(n);
}

export function buildObservationId(parts: {
  sourceId: string;
  commodity: string;
  state: string;
  district: string;
  mandi: string;
  variety?: string;
  observationDate: string;
}): string {
  const raw = [
    parts.sourceId.toLowerCase().trim(),
    parts.state.toLowerCase().trim(),
    parts.district.toLowerCase().trim(),
    parts.mandi.toLowerCase().trim(),
    parts.commodity.toLowerCase().trim(),
    (parts.variety || '').toLowerCase().trim(),
    parts.observationDate.trim(),
  ].join('|');
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 24);
}

interface DataGovPayload {
  status?: string;
  message?: string;
  updated_date?: string;
  total?: number;
  count?: number;
  records?: Array<Record<string, unknown>>;
}

async function fetchDataGovPage(params: {
  apiKey: string;
  state?: string;
  commodity?: string;
  limit: number;
  offset?: number;
}): Promise<{ httpStatus: number; data: DataGovPayload }> {
  const qs = new URLSearchParams({
    'api-key': params.apiKey,
    format: 'json',
    limit: String(params.limit),
    offset: String(params.offset ?? 0),
  });
  // Verified live: data.gov.in exposes state as `state.keyword`
  if (params.state) qs.set('filters[state.keyword]', params.state);
  if (params.commodity) qs.set('filters[commodity]', params.commodity);

  const url = `https://api.data.gov.in/resource/${AGMARKNET_RESOURCE_ID}?${qs.toString()}`;
  const resp = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  const text = await resp.text();
  let data: DataGovPayload = {};
  try {
    data = JSON.parse(text) as DataGovPayload;
  } catch {
    throw new Error(`Invalid JSON from data.gov.in (HTTP ${resp.status})`);
  }
  if (!resp.ok) {
    const err = new Error(
      (data as { error?: string }).error || data.message || `data.gov.in returned HTTP ${resp.status}`
    ) as Error & { httpStatus?: number };
    err.httpStatus = resp.status;
    throw err;
  }
  if (data.status === 'error') {
    const err = new Error(data.message || 'data.gov.in returned error status') as Error & {
      httpStatus?: number;
    };
    err.httpStatus = resp.status;
    throw err;
  }
  return { httpStatus: resp.status, data };
}

function mapDataGovRows(
  rawRows: Array<Record<string, unknown>>,
  sourcePublicationDate: string | null,
  retrievedAt: string
): NormalizedMarketObservation[] {
  const out: NormalizedMarketObservation[] = [];
  for (const raw of rawRows) {
    const state = String(raw.state || '').trim();
    const district = String(raw.district || '').trim();
    const mandi = String(raw.market || '').trim().replace(/\s+/g, ' ');
    const originalCommodity = String(raw.commodity || '').trim();
    const commodity = normalizeCommodityName(originalCommodity);
    const observationDate = normalizeDateString(String(raw.arrival_date || ''));
    const modalPriceInr = parsePositivePrice(raw.modal_price);
    const minP = parsePositivePrice(raw.min_price);
    const maxP = parsePositivePrice(raw.max_price);

    if (!state || !district || !mandi || !commodity || !observationDate || !modalPriceInr) {
      continue;
    }
    const variety = raw.variety ? String(raw.variety).trim() : undefined;
    const grade = raw.grade ? String(raw.grade).trim() : undefined;

    const minPriceInr = minP !== null ? Math.min(minP, modalPriceInr) : null;
    const maxPriceInr = maxP !== null ? Math.max(maxP, modalPriceInr) : null;

    out.push({
      id: buildObservationId({
        sourceId: 'agmarknet_data_gov',
        commodity,
        state,
        district,
        mandi,
        variety,
        observationDate,
      }),
      sourceId: 'agmarknet_data_gov',
      sourceName: 'AGMARKNET (data.gov.in)',
      granularity: 'daily',
      commodity,
      originalCommodity,
      variety,
      grade,
      state,
      district,
      mandi,
      observationDate,
      minPriceInr,
      maxPriceInr,
      modalPriceInr,
      arrivalQuantityTonnes: null,
      originalUnit: 'Rs./Quintal',
      standardizedUnit: 'INR/quintal',
      sourcePublicationDate,
      retrievedAt,
      updatedAt: retrievedAt,
    });
  }
  return out;
}

/**
 * Fetches verified daily mandi observations from official AGMARKNET (data.gov.in) resource `...0070`.
 * Prioritizes Maharashtra coverage plus pan-India staple crops.
 * Uses DATA_GOV_IN_API_KEY when set; otherwise falls back to data.gov.in's documented public sample key
 * with polite bounded pagination (never fabricates prices).
 */
export async function fetchAgmarknetObservations(options?: {
  state?: string;
  limit?: number;
}): Promise<SourceFetchResult> {
  const nowIso = new Date().toISOString();
  lastAttemptAt = nowIso;
  const customKey = hasCustomDataGovKey();
  const apiKey = customKey
    ? process.env.DATA_GOV_IN_API_KEY!.trim()
    : OGD_DOCUMENTED_SAMPLE_KEY;

  const targetState = options?.state || 'Maharashtra';
  const collected: NormalizedMarketObservation[] = [];
  const seenIds = new Set<string>();
  let totalFetched = 0;
  let pubDate: string | null = null;
  let statusHttp: number | null = null;

  const addBatch = (rows: NormalizedMarketObservation[]) => {
    for (const r of rows) {
      if (!seenIds.has(r.id)) {
        seenIds.add(r.id);
        collected.push(r);
      }
    }
  };

  try {
    if (customKey) {
      // Full authenticated access: pull Maharashtra + pan-India snapshots
      const limit = Math.max(50, Math.min(500, options?.limit ?? 300));
      const [mhPage, indiaPage] = await Promise.all([
        fetchDataGovPage({ apiKey, state: targetState, limit }),
        fetchDataGovPage({ apiKey, limit: 200 }),
      ]);
      statusHttp = mhPage.httpStatus;
      pubDate = mhPage.data.updated_date || indiaPage.data.updated_date || null;

      const mhRows = Array.isArray(mhPage.data.records) ? mhPage.data.records : [];
      const inRows = Array.isArray(indiaPage.data.records) ? indiaPage.data.records : [];
      totalFetched = mhRows.length + inRows.length;
      addBatch(mapDataGovRows(mhRows, pubDate, nowIso));
      addBatch(mapDataGovRows(inRows, pubDate, nowIso));
    } else {
      // Official documented public sample key (10 rows/request).
      // Fetch priority Maharashtra crops + 2 general Maharashtra pages + 2 pan-India pages politely.
      const requests: Array<{ state?: string; commodity?: string; offset?: number }> = [
        ...PRIORITY_COMMODITIES.map((commodity) => ({ state: targetState, commodity, offset: 0 })),
        { state: targetState, offset: 0 },
        { state: targetState, offset: 10 },
        { offset: 0 },
        { offset: 10 },
      ];

      let rateLimited = false;
      for (const req of requests) {
        try {
          const { httpStatus, data } = await fetchDataGovPage({
            apiKey,
            state: req.state,
            commodity: req.commodity,
            limit: 10,
            offset: req.offset ?? 0,
          });
          statusHttp = httpStatus;
          if (!pubDate && data.updated_date) pubDate = data.updated_date;
          const rows = Array.isArray(data.records) ? data.records : [];
          totalFetched += rows.length;
          addBatch(mapDataGovRows(rows, data.updated_date || pubDate, nowIso));
        } catch (pageErr) {
          const typed = pageErr as Error & { httpStatus?: number };
          if (typed.httpStatus === 429) {
            statusHttp = 429;
            rateLimited = true;
            break;
          }
          // Continue remaining independent queries on transient single-crop timeout
        }
      }

      if (collected.length === 0) {
        throw new Error(
          rateLimited
            ? 'AGMARKNET public sample key is temporarily rate-limited (HTTP 429). Existing records are preserved; set DATA_GOV_IN_API_KEY for dedicated quota.'
            : 'All AGMARKNET public-sample requests returned empty or failed.'
        );
      }
    }

    lastSuccessAt = nowIso;
    latestSourcePublicationDate = pubDate || latestSourcePublicationDate;
    lastHttpStatus = statusHttp;
    lastError = null;
    lastMessage = customKey
      ? `Retrieved ${collected.length} verified records from AGMARKNET (full API key access).`
      : `Retrieved ${collected.length} verified records via AGMARKNET public sample access (set DATA_GOV_IN_API_KEY for full 500-row pages).`;

    return {
      sourceId: 'agmarknet_data_gov',
      sourceName: 'AGMARKNET (data.gov.in)',
      status: 'success',
      httpStatus: statusHttp,
      sourcePublicationDate: pubDate,
      recordsFetched: totalFetched,
      observations: collected,
      message: lastMessage,
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : 'AGMARKNET request failed';
    const sanitized = rawMsg.replace(/api-key=[^&\s]+/gi, 'api-key=[REDACTED]');
    lastError = sanitized;
    lastHttpStatus = statusHttp;
    lastMessage = `AGMARKNET fetch failed: ${sanitized}`;
    return {
      sourceId: 'agmarknet_data_gov',
      sourceName: 'AGMARKNET (data.gov.in)',
      status: 'failed',
      httpStatus: statusHttp,
      sourcePublicationDate: latestSourcePublicationDate,
      recordsFetched: totalFetched,
      observations: collected,
      message: lastMessage,
    };
  }
}

export function getAgmarknetSourceHealth(recordCount: number): MarketSourceHealth {
  const customKey = hasCustomDataGovKey();
  return {
    id: 'agmarknet_data_gov',
    name: 'AGMARKNET (data.gov.in)',
    docsUrl: 'https://data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi',
    accessMode: customKey ? 'api_key_full' : 'public_sample',
    status: lastError ? (recordCount > 0 ? 'public_sample' : 'error') : customKey ? 'available' : 'public_sample',
    configured: true, // Always usable via official resource ...0070 (full key optional)
    requiresKey: false,
    envVarName: 'DATA_GOV_IN_API_KEY',
    message: lastMessage,
    lastAttemptAt,
    lastSuccessAt,
    latestSourcePublicationDate,
    lastHttpStatus,
    lastError,
    recordCount,
    resourceId: AGMARKNET_RESOURCE_ID,
  };
}
