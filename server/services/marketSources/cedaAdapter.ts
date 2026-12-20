import { buildObservationId } from './agmarknetAdapter.ts';
import type {
  MarketSourceHealth,
  NormalizedMarketObservation,
  SourceFetchResult,
} from './types.ts';

/**
 * CEDA Agri-Market Data API (Ashoka University)
 * Verified OpenAPI 3.0 Spec: https://api.ceda.ashoka.edu.in/documentation/
 * Base URL: https://api.ceda.ashoka.edu.in/v1
 * Auth: Bearer token (free registration with email OTP on CEDA Data Portal).
 * Probed live: returns HTTP 401 {"status":"failure","message":"Unauthorised, no api key passed."} without key.
 */
const CEDA_BASE_URL = 'https://api.ceda.ashoka.edu.in/v1';

interface CedaCommodity {
  id: number;
  name: string;
}

interface CedaGeography {
  state_id: number;
  state_name: string;
  districts: Array<{ district_id: number; district_name: string }>;
}

interface CedaMarket {
  census_state_id: number;
  census_district_id: number;
  market_id: number;
  market_name: string;
}

interface CedaPriceRow {
  date: string;
  commodity_id: number;
  census_state_id: number;
  census_district_id: number;
  market_id: number;
  min_price: number;
  max_price: number;
  modal_price: number;
}

interface CedaQuantityRow {
  date: string;
  commodity_id: number;
  census_state_id: number;
  census_district_id: number;
  market_id: number;
  quantity: number;
}

let lastAttemptAt: string | null = null;
let lastSuccessAt: string | null = null;
let latestSourcePublicationDate: string | null = null;
let lastHttpStatus: number | null = 401;
let lastError: string | null = null;
let lastMessage =
  'CEDA API requires a registered free API key (verified HTTP 401 without Bearer token). Set CEDA_API_KEY in Secrets to enable multi-year historical price & arrival quantity sync.';

export function hasCedaApiKey(): boolean {
  const key = process.env.CEDA_API_KEY;
  return Boolean(key && key.trim().length > 10 && !key.startsWith('MY_'));
}

async function cedaRequest<T>(path: string, init?: RequestInit): Promise<{ status: number; data: T }> {
  const apiKey = process.env.CEDA_API_KEY!.trim();
  const resp = await fetch(`${CEDA_BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    signal: AbortSignal.timeout(15_000),
  });
  const text = await resp.text();
  let json: T;
  try {
    json = JSON.parse(text) as T;
  } catch {
    throw new Error(`Invalid JSON from CEDA ${path} (HTTP ${resp.status})`);
  }
  if (!resp.ok) {
    const errObj = json as { message?: string };
    const err = new Error(errObj?.message || `CEDA returned HTTP ${resp.status}`) as Error & {
      httpStatus?: number;
    };
    err.httpStatus = resp.status;
    throw err;
  }
  return { status: resp.status, data: json };
}

export async function fetchCedaCommodities(): Promise<CedaCommodity[]> {
  if (!hasCedaApiKey()) return [];
  const { data } = await cedaRequest<{ commodities?: CedaCommodity[] }>('/agmarknet/commodities');
  return Array.isArray(data.commodities) ? data.commodities : [];
}

export async function fetchCedaGeographies(): Promise<CedaGeography[]> {
  if (!hasCedaApiKey()) return [];
  const { data } = await cedaRequest<{ geographies?: CedaGeography[] }>('/agmarknet/geographies');
  return Array.isArray(data.geographies) ? data.geographies : [];
}

export async function fetchCedaMarkets(params: {
  commodity_id: number;
  state_id: number;
  district_id: number;
  indicator?: 'price' | 'quantity';
}): Promise<CedaMarket[]> {
  if (!hasCedaApiKey()) return [];
  const { data } = await cedaRequest<{ data?: CedaMarket[] }>('/agmarknet/markets', {
    method: 'POST',
    body: JSON.stringify({
      commodity_id: params.commodity_id,
      state_id: params.state_id,
      district_id: params.district_id,
      indicator: params.indicator || 'price',
    }),
  });
  return Array.isArray(data.data) ? data.data : [];
}

const TARGET_CEDA_COMMODITIES = ['Onion', 'Soyabean', 'Soybean', 'Cotton', 'Wheat', 'Turmeric', 'Tomato'];

/**
 * Fetches multi-month historical prices AND arrival quantities from CEDA Agri-Market API
 * when CEDA_API_KEY is configured. Prioritizes Maharashtra coverage.
 */
export async function fetchCedaHistoricalObservations(options?: {
  stateName?: string;
  lookbackDays?: number;
}): Promise<SourceFetchResult> {
  const nowIso = new Date().toISOString();
  lastAttemptAt = nowIso;

  if (!hasCedaApiKey()) {
    lastHttpStatus = 401;
    lastMessage =
      'CEDA API key (CEDA_API_KEY) not configured. Register via email OTP at api.ceda.ashoka.edu.in to unlock multi-year daily history and arrival quantities.';
    return {
      sourceId: 'ceda_ashoka',
      sourceName: 'CEDA Agri-Market API (Ashoka University)',
      status: 'not_configured',
      httpStatus: 401,
      sourcePublicationDate: null,
      recordsFetched: 0,
      observations: [],
      message: lastMessage,
    };
  }

  try {
    const [commodities, geographies] = await Promise.all([
      fetchCedaCommodities(),
      fetchCedaGeographies(),
    ]);

    const targetStateName = (options?.stateName || 'Maharashtra').toLowerCase();
    const stateObj = geographies.find((g) => g.state_name.toLowerCase() === targetStateName);
    if (!stateObj) {
      throw new Error(`State '${options?.stateName || 'Maharashtra'}' not found in CEDA geographies.`);
    }

    const districtNameById = new Map<number, string>();
    for (const d of stateObj.districts || []) {
      districtNameById.set(d.district_id, d.district_name);
    }

    const toDate = new Date().toISOString().slice(0, 10);
    const lookbackDays = Math.max(30, Math.min(1095, options?.lookbackDays ?? 365));
    const fromDate = new Date(Date.now() - lookbackDays * 86_400_000).toISOString().slice(0, 10);

    const matchingCommodities = commodities
      .filter((c) => TARGET_CEDA_COMMODITIES.some((t) => c.name.toLowerCase().includes(t.toLowerCase())))
      .slice(0, 5);

    const observations: NormalizedMarketObservation[] = [];
    let latestDate: string | null = null;
    let totalFetched = 0;

    for (const comm of matchingCommodities) {
      const [priceResp, qtyResp] = await Promise.all([
        cedaRequest<{ data?: CedaPriceRow[] }>('/agmarknet/prices', {
          method: 'POST',
          body: JSON.stringify({
            commodity_id: comm.id,
            state_id: stateObj.state_id,
            from_date: fromDate,
            to_date: toDate,
          }),
        }),
        cedaRequest<{ data?: CedaQuantityRow[] }>('/agmarknet/quantities', {
          method: 'POST',
          body: JSON.stringify({
            commodity_id: comm.id,
            state_id: stateObj.state_id,
            from_date: fromDate,
            to_date: toDate,
          }),
        }).catch(() => ({ status: 200, data: { data: [] as CedaQuantityRow[] } })),
      ]);

      const qtyMap = new Map<string, number>();
      for (const q of qtyResp.data.data || []) {
        if (typeof q.quantity === 'number' && Number.isFinite(q.quantity)) {
          qtyMap.set(`${q.date}|${q.census_district_id}|${q.market_id}`, q.quantity);
        }
      }

      const rows = priceResp.data.data || [];
      totalFetched += rows.length;
      for (const row of rows) {
        if (!row.date || typeof row.modal_price !== 'number' || row.modal_price <= 0) continue;
        const district =
          districtNameById.get(row.census_district_id) || `District #${row.census_district_id}`;
        const mandi = row.market_id ? `Market #${row.market_id}` : `${stateObj.state_name} Avg`;
        const commodity = comm.name.toLowerCase() === 'soyabean' ? 'Soybean' : comm.name;
        const observationDate = row.date.slice(0, 10);
        if (!latestDate || observationDate > latestDate) latestDate = observationDate;

        const qty = qtyMap.get(`${row.date}|${row.census_district_id}|${row.market_id}`) ?? null;
        observations.push({
          id: buildObservationId({
            sourceId: 'ceda_ashoka',
            commodity,
            state: stateObj.state_name,
            district,
            mandi,
            observationDate,
          }),
          sourceId: 'ceda_ashoka',
          sourceName: 'CEDA Agri-Market API (Ashoka University)',
          granularity: 'daily',
          commodity,
          originalCommodity: comm.name,
          state: stateObj.state_name,
          district,
          mandi,
          observationDate,
          minPriceInr: row.min_price > 0 ? Math.round(row.min_price) : null,
          maxPriceInr: row.max_price > 0 ? Math.round(row.max_price) : null,
          modalPriceInr: Math.round(row.modal_price),
          arrivalQuantityTonnes: qty !== null ? Number(qty.toFixed(2)) : null,
          originalUnit: 'Rs./Quintal',
          standardizedUnit: 'INR/quintal',
          sourcePublicationDate: latestDate,
          retrievedAt: nowIso,
          updatedAt: nowIso,
        });
      }
    }

    lastSuccessAt = nowIso;
    latestSourcePublicationDate = latestDate;
    lastHttpStatus = 200;
    lastError = null;
    lastMessage = `Retrieved ${observations.length} historical CEDA observations (${fromDate} to ${toDate}).`;

    return {
      sourceId: 'ceda_ashoka',
      sourceName: 'CEDA Agri-Market API (Ashoka University)',
      status: 'success',
      httpStatus: 200,
      sourcePublicationDate: latestDate,
      recordsFetched: totalFetched,
      observations,
      message: lastMessage,
    };
  } catch (err) {
    const typed = err as Error & { httpStatus?: number };
    const status = typed.httpStatus ?? 500;
    lastHttpStatus = status;
    lastError = typed.message;
    lastMessage =
      status === 401
        ? 'CEDA API key rejected (HTTP 401). Please verify CEDA_API_KEY in Secrets.'
        : `CEDA sync error: ${typed.message}`;
    return {
      sourceId: 'ceda_ashoka',
      sourceName: 'CEDA Agri-Market API (Ashoka University)',
      status: status === 401 ? 'auth_required' : 'failed',
      httpStatus: status,
      sourcePublicationDate: latestSourcePublicationDate,
      recordsFetched: 0,
      observations: [],
      message: lastMessage,
    };
  }
}

export function getCedaSourceHealth(recordCount: number): MarketSourceHealth {
  const configured = hasCedaApiKey();
  return {
    id: 'ceda_ashoka',
    name: 'CEDA Agri-Market API (Ashoka University)',
    docsUrl: 'https://api.ceda.ashoka.edu.in/documentation/',
    accessMode: configured ? 'api_key_full' : 'auth_required',
    status: !configured ? 'not_configured' : lastError ? 'error' : 'available',
    configured,
    requiresKey: true,
    envVarName: 'CEDA_API_KEY',
    message: lastMessage,
    lastAttemptAt,
    lastSuccessAt,
    latestSourcePublicationDate,
    lastHttpStatus,
    lastError,
    recordCount,
  };
}
