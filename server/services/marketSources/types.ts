export type MarketDataGranularity = 'daily' | 'monthly';

export type MarketSourceId =
  | 'agmarknet_data_gov'
  | 'ceda_ashoka'
  | 'enam_portal'
  | 'admin_verified';

export type MarketSourceStatusCode =
  | 'available'
  | 'public_sample'
  | 'not_configured'
  | 'auth_required'
  | 'error';

export interface NormalizedMarketObservation {
  id: string;
  sourceId: MarketSourceId;
  sourceName: string;
  granularity: MarketDataGranularity;
  commodity: string;
  originalCommodity?: string;
  variety?: string;
  grade?: string;
  state: string;
  district: string;
  mandi: string;
  observationDate: string; // YYYY-MM-DD (or YYYY-MM-01 for monthly observations)
  minPriceInr: number | null;
  maxPriceInr: number | null;
  modalPriceInr: number; // Always standardized to INR / quintal
  arrivalQuantityTonnes: number | null;
  originalUnit: string;
  standardizedUnit: 'INR/quintal';
  sourcePublicationDate: string | null;
  retrievedAt: string;
  updatedAt: string;
}

export interface MonthlyAggregateRecord {
  id: string;
  sourceId: MarketSourceId | 'aggregated_multi';
  sourceName: string;
  granularity: 'monthly';
  commodity: string;
  state: string;
  district: string;
  mandi: string;
  month: string; // YYYY-MM
  observationDate: string; // YYYY-MM-01
  avgModalPriceInr: number;
  minPriceInr: number;
  maxPriceInr: number;
  totalArrivalTonnes: number | null;
  dailySampleCount: number;
  standardizedUnit: 'INR/quintal';
  updatedAt: string;
}

export interface MarketSourceHealth {
  id: MarketSourceId;
  name: string;
  docsUrl: string;
  accessMode: 'api_key_full' | 'public_sample' | 'auth_required' | 'manual_import';
  status: MarketSourceStatusCode;
  configured: boolean;
  requiresKey: boolean;
  envVarName: string | null;
  message: string;
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  latestSourcePublicationDate: string | null;
  lastHttpStatus: number | null;
  lastError: string | null;
  recordCount: number;
  resourceId?: string;
}

export interface SourceFetchResult {
  sourceId: MarketSourceId;
  sourceName: string;
  status: 'success' | 'not_configured' | 'auth_required' | 'failed';
  httpStatus: number | null;
  sourcePublicationDate: string | null;
  recordsFetched: number;
  observations: NormalizedMarketObservation[];
  message: string;
}
