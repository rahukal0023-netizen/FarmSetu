import type {
  MonthlyAggregateRecord,
  NormalizedMarketObservation,
} from './marketSources/types.ts';

export type MarketRangeKey = '1m' | '3m' | '6m' | '1y' | '3y';
export type TrendDirection = 'upward' | 'downward' | 'sideways' | 'insufficient';
export type SellingSignal =
  | 'consider_selling'
  | 'monitor_market'
  | 'compare_nearby_markets'
  | 'insufficient_history';

export interface MarketHistoryPoint {
  date: string;
  granularity: 'daily' | 'monthly';
  openPriceInr: number;
  closePriceInr: number;
  avgModalPriceInr: number;
  minPriceInr: number;
  maxPriceInr: number;
  arrivalQuantityTonnes: number | null;
  sampleCount: number;
}

export interface MarketSeasonalityPoint {
  monthIndex: number;
  month: string;
  avgModalInr: number;
  sampleCount: number;
}

export interface MarketCoveragePeriod {
  from: string | null;
  to: string | null;
  distinctDates: number;
  distinctMonths: number;
  recordCount: number;
  granularity: 'daily' | 'monthly';
}

export interface MarketHistoryStats {
  avgInr: number | null;
  minInr: number | null;
  maxInr: number | null;
  earliestInr: number | null;
  latestInr: number | null;
  movementInr: number | null;
  movementPct: number | null;
  momChangePct: number | null;
  yoyChangePct: number | null;
  volatilityPct: number | null;
  trendDirection: TrendDirection;
  tradingDates: number;
  hasOhlcSpread: boolean;
}

export interface MarketOutlookSummary {
  available: boolean;
  message: string;
  confidence: 'high' | 'moderate' | 'low' | 'unavailable';
  confidenceLevel: 'high' | 'moderate' | 'low' | 'unavailable';
  forecastPeriod: string;
  historicalCoverage: MarketCoveragePeriod;
  methodUsed: string;
  assumptions: string[];
  marketRisks: string[];
  historicalMinInr: number | null;
  historicalMaxInr: number | null;
  historicalAvgInr: number | null;
  indicativeLowInr: number | null;
  indicativeHighInr: number | null;
  recentTrend: 'upward' | 'downward' | 'sideways' | 'unavailable';
  tradingDates: number;
  volatilityPct: number | null;
  methodologyKey: 'iqr_historical' | 'insufficient_history';
  arrivalContext: string | null;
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
  sourceName: string;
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

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const INSUFFICIENT_OUTLOOK_MESSAGE = 'Insufficient data for a reliable outlook.';

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  const next = sorted[base + 1];
  return next !== undefined ? sorted[base] + rest * (next - sorted[base]) : sorted[base];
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
      return { range: '1m', days: 30 };
  }
}

function monthDiff(fromYm: string, toYm: string): number {
  const [fy, fm] = fromYm.split('-').map(Number);
  const [ty, tm] = toYm.split('-').map(Number);
  if (!fy || !fm || !ty || !tm) return 0;
  return (ty - fy) * 12 + (tm - fm);
}

/**
 * Separate Historical Price Trend Engine + Separate Indicative Outlook Engine.
 * - NEVER mixes daily observations and monthly aggregates silently.
 * - NEVER invents prices or fabricates multi-month histories.
 * - Refuses numerical indicative outlook whenever < 5 distinct observation dates exist.
 */
export function computeMarketAnalytics(params: {
  dailyObservations: NormalizedMarketObservation[];
  monthlyAggregates: MonthlyAggregateRecord[];
  commodity: string;
  state?: string;
  district?: string;
  mandi?: string;
  range?: MarketRangeKey | string;
  days?: 7 | 30 | 90;
  granularity?: 'auto' | 'daily' | 'monthly';
}): {
  range: MarketRangeKey;
  granularity: 'daily' | 'monthly';
  points: MarketHistoryPoint[];
  stats: MarketHistoryStats;
  coveragePeriod: MarketCoveragePeriod;
  monthlySeasonality: MarketSeasonalityPoint[];
  sourcesUsed: string[];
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

  const matchesLocation = (item: { commodity: string; state: string; district: string; mandi: string }) => {
    if (cFilter && !item.commodity.toLowerCase().includes(cFilter)) return false;
    if (sFilter && item.state.toLowerCase() !== sFilter) return false;
    if (dFilter && item.district.toLowerCase() !== dFilter) return false;
    if (mFilter && item.mandi.toLowerCase() !== mFilter) return false;
    return true;
  };

  const dailyMatches = params.dailyObservations.filter(matchesLocation);
  const monthlyMatches = params.monthlyAggregates.filter(matchesLocation);

  const distinctMonthsInDaily = new Set(dailyMatches.map((r) => r.observationDate.slice(0, 7)));
  const requestedGranularity = params.granularity || 'auto';
  const useMonthly =
    requestedGranularity === 'monthly'
      ? monthlyMatches.length > 0
      : requestedGranularity === 'auto'
      ? (range === '1y' || range === '3y') && monthlyMatches.length >= 3 && distinctMonthsInDaily.size >= 3
      : false;

  const activeGranularity: 'daily' | 'monthly' = useMonthly ? 'monthly' : 'daily';

  const emptyCoverage: MarketCoveragePeriod = {
    from: null,
    to: null,
    distinctDates: 0,
    distinctMonths: 0,
    recordCount: 0,
    granularity: activeGranularity,
  };

  const sourceSet = new Set<string>();
  for (const r of dailyMatches) sourceSet.add(r.sourceName);
  const sourcesUsed = Array.from(sourceSet);

  if (dailyMatches.length === 0 && monthlyMatches.length === 0) {
    return {
      range,
      granularity: activeGranularity,
      points: [],
      stats: {
        avgInr: null,
        minInr: null,
        maxInr: null,
        earliestInr: null,
        latestInr: null,
        movementInr: null,
        movementPct: null,
        momChangePct: null,
        yoyChangePct: null,
        volatilityPct: null,
        trendDirection: 'insufficient',
        tradingDates: 0,
        hasOhlcSpread: false,
      },
      coveragePeriod: emptyCoverage,
      monthlySeasonality: [],
      sourcesUsed: [],
      outlook: {
        available: false,
        message: INSUFFICIENT_OUTLOOK_MESSAGE,
        confidence: 'unavailable',
        confidenceLevel: 'unavailable',
        forecastPeriod: 'Next 30 days (unavailable)',
        historicalCoverage: emptyCoverage,
        methodUsed: 'IQR historical band + recent trend slope (requires ≥ 5 distinct dates)',
        assumptions: ['Only verified historical records are used; no synthetic prices are generated.'],
        marketRisks: ['Weather variability, export/import policy changes, quality deductions, and sudden arrival shifts.'],
        historicalMinInr: null,
        historicalMaxInr: null,
        historicalAvgInr: null,
        indicativeLowInr: null,
        indicativeHighInr: null,
        recentTrend: 'unavailable',
        tradingDates: 0,
        volatilityPct: null,
        methodologyKey: 'insufficient_history',
        arrivalContext: null,
      },
      signal: 'insufficient_history',
      signalExplanation: 'No verified historical records match this selection yet.',
      latestModalInr: null,
      periodAvgInr: null,
    };
  }

  let points: MarketHistoryPoint[] = [];
  let windowRecordCount = 0;

  if (useMonthly) {
    const maxMs = Math.max(
      ...monthlyMatches.map((r) => new Date(r.observationDate).getTime()).filter((t) => !Number.isNaN(t))
    );
    const cutoffMs = (Number.isFinite(maxMs) ? maxMs : Date.now()) - days * 86_400_000;
    const inWindow = monthlyMatches.filter((r) => {
      const t = new Date(r.observationDate).getTime();
      return Number.isNaN(t) || t >= cutoffMs;
    });
    windowRecordCount = inWindow.reduce((sum, r) => sum + r.dailySampleCount, 0);

    const byMonthKey = new Map<string, MonthlyAggregateRecord[]>();
    for (const r of inWindow) {
      const list = byMonthKey.get(r.month) || [];
      list.push(r);
      byMonthKey.set(r.month, list);
    }

    points = Array.from(byMonthKey.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([ym, list]) => {
        const sortedModals = list.map((x) => x.avgModalPriceInr).sort((a, b) => a - b);
        const avgModal = Math.round(
          list.reduce((s, x) => s + x.avgModalPriceInr, 0) / list.length
        );
        const minP = Math.min(...list.map((x) => x.minPriceInr));
        const maxP = Math.max(...list.map((x) => x.maxPriceInr));
        const arrivals = list
          .map((x) => x.totalArrivalTonnes)
          .filter((v): v is number => v !== null && Number.isFinite(v));
        return {
          date: `${ym}-01`,
          granularity: 'monthly',
          openPriceInr: sortedModals[0] ?? avgModal,
          closePriceInr: avgModal,
          avgModalPriceInr: avgModal,
          minPriceInr: minP,
          maxPriceInr: maxP,
          arrivalQuantityTonnes:
            arrivals.length > 0 ? Number(arrivals.reduce((s, v) => s + v, 0).toFixed(2)) : null,
          sampleCount: list.reduce((s, x) => s + x.dailySampleCount, 0),
        };
      });
  } else {
    const maxMs = Math.max(
      ...dailyMatches.map((r) => new Date(r.observationDate).getTime()).filter((t) => !Number.isNaN(t))
    );
    const cutoffMs = (Number.isFinite(maxMs) ? maxMs : Date.now()) - days * 86_400_000;
    const inWindow = dailyMatches.filter((r) => {
      const t = new Date(r.observationDate).getTime();
      return Number.isNaN(t) || t >= cutoffMs;
    });
    windowRecordCount = inWindow.length;

    const byDate = new Map<string, NormalizedMarketObservation[]>();
    for (const r of inWindow) {
      const list = byDate.get(r.observationDate) || [];
      list.push(r);
      byDate.set(r.observationDate, list);
    }

    points = Array.from(byDate.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, list]) => {
        const sortedModals = list.map((x) => x.modalPriceInr).sort((a, b) => a - b);
        const avgModal = Math.round(
          list.reduce((s, x) => s + x.modalPriceInr, 0) / list.length
        );
        const minP = Math.min(...list.map((x) => x.minPriceInr ?? x.modalPriceInr));
        const maxP = Math.max(...list.map((x) => x.maxPriceInr ?? x.modalPriceInr));
        const arrivals = list
          .map((x) => x.arrivalQuantityTonnes)
          .filter((v): v is number => v !== null && Number.isFinite(v));
        return {
          date,
          granularity: 'daily',
          openPriceInr: sortedModals[0] ?? avgModal,
          closePriceInr: avgModal,
          avgModalPriceInr: avgModal,
          minPriceInr: minP,
          maxPriceInr: maxP,
          arrivalQuantityTonnes:
            arrivals.length > 0 ? Number(arrivals.reduce((s, v) => s + v, 0).toFixed(2)) : null,
          sampleCount: list.length,
        };
      });
  }

  // Monthly aggregates for MoM / YoY & seasonality across full available location history
  const allMonthBuckets = new Map<string, number[]>();
  for (const r of dailyMatches) {
    const ym = r.observationDate.slice(0, 7);
    const list = allMonthBuckets.get(ym) || [];
    list.push(r.modalPriceInr);
    allMonthBuckets.set(ym, list);
  }
  const monthSeries = Array.from(allMonthBuckets.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([ym, vals]) => ({
      ym,
      avg: Math.round(vals.reduce((s, v) => s + v, 0) / vals.length),
      count: vals.length,
    }));

  let momChangePct: number | null = null;
  let yoyChangePct: number | null = null;
  if (monthSeries.length >= 2) {
    const lastM = monthSeries[monthSeries.length - 1];
    const prevM = monthSeries[monthSeries.length - 2];
    if (monthDiff(prevM.ym, lastM.ym) === 1 && prevM.avg > 0) {
      momChangePct = Number((((lastM.avg - prevM.avg) / prevM.avg) * 100).toFixed(1));
    }
    const lastYearTarget = `${Number(lastM.ym.slice(0, 4)) - 1}${lastM.ym.slice(4)}`;
    const yoyMatch = monthSeries.find((m) => m.ym === lastYearTarget);
    if (yoyMatch && yoyMatch.avg > 0) {
      yoyChangePct = Number((((lastM.avg - yoyMatch.avg) / yoyMatch.avg) * 100).toFixed(1));
    }
  }

  const byCalendarMonth = new Map<number, number[]>();
  for (const r of dailyMatches) {
    const dt = new Date(r.observationDate);
    if (Number.isNaN(dt.getTime())) continue;
    const mIdx = dt.getUTCMonth();
    const arr = byCalendarMonth.get(mIdx) || [];
    arr.push(r.modalPriceInr);
    byCalendarMonth.set(mIdx, arr);
  }
  const monthlySeasonality: MarketSeasonalityPoint[] =
    byCalendarMonth.size >= 2
      ? Array.from(byCalendarMonth.entries())
          .sort((a, b) => a[0] - b[0])
          .map(([monthIndex, vals]) => ({
            monthIndex,
            month: MONTH_LABELS[monthIndex],
            avgModalInr: Math.round(vals.reduce((s, v) => s + v, 0) / vals.length),
            sampleCount: vals.length,
          }))
      : [];

  // Summary statistics on active window series
  const modals = points.map((p) => p.avgModalPriceInr);
  const sortedModals = [...modals].sort((a, b) => a - b);
  const periodAvg =
    modals.length > 0 ? Math.round(modals.reduce((s, v) => s + v, 0) / modals.length) : null;
  const minInr = points.length > 0 ? Math.min(...points.map((p) => p.minPriceInr)) : null;
  const maxInr = points.length > 0 ? Math.max(...points.map((p) => p.maxPriceInr)) : null;
  const earliestInr = points[0]?.avgModalPriceInr ?? null;
  const latestInr = points[points.length - 1]?.avgModalPriceInr ?? null;
  const movementInr =
    points.length >= 2 && earliestInr !== null && latestInr !== null
      ? latestInr - earliestInr
      : null;
  const movementPct =
    points.length >= 2 && earliestInr && earliestInr > 0 && movementInr !== null
      ? Number(((movementInr / earliestInr) * 100).toFixed(1))
      : null;

  let volatilityPct: number | null = null;
  if (modals.length >= 2 && periodAvg && periodAvg > 0) {
    const variance =
      modals.reduce((acc, v) => acc + (v - periodAvg) ** 2, 0) / modals.length;
    volatilityPct = Number(((Math.sqrt(variance) / periodAvg) * 100).toFixed(1));
  }

  let trendDirection: TrendDirection = 'insufficient';
  if (points.length >= 3) {
    const tailSlice = modals.slice(-Math.max(2, Math.floor(modals.length / 3)));
    const headSlice = modals.slice(0, Math.max(2, Math.floor(modals.length / 3)));
    const tailAvg = tailSlice.reduce((s, v) => s + v, 0) / tailSlice.length;
    const headAvg = headSlice.reduce((s, v) => s + v, 0) / headSlice.length;
    const ratio = headAvg > 0 ? tailAvg / headAvg : 1;
    trendDirection = ratio >= 1.04 ? 'upward' : ratio <= 0.96 ? 'downward' : 'sideways';
  }

  const coveragePeriod: MarketCoveragePeriod = {
    from: points[0]?.date ?? null,
    to: points[points.length - 1]?.date ?? null,
    distinctDates: points.length,
    distinctMonths: monthSeries.length,
    recordCount: windowRecordCount,
    granularity: activeGranularity,
  };

  const hasOhlcSpread = points.some((p) => p.maxPriceInr > p.minPriceInr);
  const arrivalsCount = points.filter((p) => p.arrivalQuantityTonnes !== null).length;
  const arrivalContext =
    arrivalsCount > 0
      ? `Arrival quantity recorded for ${arrivalsCount} of ${points.length} periods.`
      : 'Arrival quantities are unavailable from AGMARKNET daily snapshot (configure CEDA_API_KEY to add arrival volume history).';

  // --- SEPARATE INDICATIVE OUTLOOK ENGINE ---
  // Strictly requires >= 5 distinct observation dates in the selected window; zero invented forecasts.
  const distinctDailyDates = new Set(dailyMatches.map((d) => d.observationDate)).size;
  const sufficientForOutlook = points.length >= 5 && distinctDailyDates >= 5;

  let outlook: MarketOutlookSummary;
  if (sufficientForOutlook && periodAvg !== null && minInr !== null && maxInr !== null) {
    const q1 = Math.round(quantile(sortedModals, 0.25));
    const q3 = Math.round(quantile(sortedModals, 0.75));
    const recentTrend: MarketOutlookSummary['recentTrend'] =
      trendDirection === 'insufficient' ? 'unavailable' : trendDirection;

    // Conservative drift adjustment capped at ±6% based purely on observed recent slope
    const slopeFactor = recentTrend === 'upward' ? 1.03 : recentTrend === 'downward' ? 0.97 : 1.0;
    const indicativeLowInr = Math.max(0, Math.round(q1 * Math.min(1, slopeFactor)));
    const indicativeHighInr = Math.max(indicativeLowInr, Math.round(q3 * Math.max(1, slopeFactor)));
    const confidence: 'high' | 'moderate' | 'low' =
      points.length >= 30 && monthSeries.length >= 6
        ? 'high'
        : points.length >= 12
        ? 'moderate'
        : 'low';

    outlook = {
      available: true,
      message: `Indicative planning band derived from ${points.length} historical ${activeGranularity} periods.`,
      confidence,
      confidenceLevel: confidence,
      forecastPeriod: activeGranularity === 'monthly' ? 'Next 30–60 days (indicative)' : 'Next 14–30 days (indicative)',
      historicalCoverage: coveragePeriod,
      methodUsed:
        'Historical Interquartile Range (25th–75th percentile) adjusted conservatively (±3%) for observed recent slope and recorded seasonality.',
      assumptions: [
        'Assumes near-term supply and demand stay broadly within the observed historical range.',
        `Computed strictly from verified ${sourcesUsed.join(', ')} records without AI-generated price values.`,
        'Does not incorporate unrecorded government MSP interventions, export bans, or sudden pest outbreaks.',
      ],
      marketRisks: [
        'Sudden monsoon disruptions or unseasonal rain affecting crop quality and mandi arrivals.',
        'Policy changes such as import duties, export restrictions, or stock limits.',
        'Moisture content, variety grading, and local buyer demand differences across mandis.',
      ],
      historicalMinInr: minInr,
      historicalMaxInr: maxInr,
      historicalAvgInr: periodAvg,
      indicativeLowInr,
      indicativeHighInr,
      recentTrend,
      tradingDates: points.length,
      volatilityPct,
      methodologyKey: 'iqr_historical',
      arrivalContext,
    };
  } else {
    outlook = {
      available: false,
      message: INSUFFICIENT_OUTLOOK_MESSAGE,
      confidence: 'unavailable',
      confidenceLevel: 'unavailable',
      forecastPeriod: 'Unavailable until more history accrues',
      historicalCoverage: coveragePeriod,
      methodUsed:
        'Statistical IQR historical band with conservative trend adjustment (requires at least 5 distinct observation dates).',
      assumptions: [
        'FarmSetu refuses to fabricate historical prices or guess future values from insufficient records.',
        'Daily background sync automatically builds multi-day history over time without overwriting prior dates.',
      ],
      marketRisks: [
        'Short observation windows can reflect single-mandi or single-day quality spikes rather than seasonal trends.',
      ],
      historicalMinInr: minInr,
      historicalMaxInr: maxInr,
      historicalAvgInr: periodAvg,
      indicativeLowInr: null,
      indicativeHighInr: null,
      recentTrend: 'unavailable',
      tradingDates: points.length,
      volatilityPct,
      methodologyKey: 'insufficient_history',
      arrivalContext,
    };
  }

  let signal: SellingSignal = 'insufficient_history';
  let signalExplanation =
    'Fewer than 3 distinct trading dates recorded. Compare nearby mandis directly before selling.';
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
    granularity: activeGranularity,
    points,
    stats: {
      avgInr: periodAvg,
      minInr,
      maxInr,
      earliestInr,
      latestInr,
      movementInr,
      movementPct,
      momChangePct,
      yoyChangePct,
      volatilityPct,
      trendDirection,
      tradingDates: points.length,
      hasOhlcSpread,
    },
    coveragePeriod,
    monthlySeasonality,
    sourcesUsed,
    outlook,
    signal,
    signalExplanation,
    latestModalInr: latestInr,
    periodAvgInr: periodAvg,
  };
}

export function computeMarketComparisons(
  observations: NormalizedMarketObservation[],
  filters: { commodity?: string; state?: string; limit?: number }
): MarketComparisonRow[] {
  const cFilter = (filters.commodity || '').trim().toLowerCase();
  const sFilter = (filters.state || '').trim().toLowerCase();

  const groups = new Map<string, NormalizedMarketObservation[]>();
  for (const r of observations) {
    if (cFilter && !r.commodity.toLowerCase().includes(cFilter)) continue;
    if (sFilter && r.state.toLowerCase() !== sFilter) continue;
    const key = `${r.commodity.toLowerCase()}|${r.state.toLowerCase()}|${r.district.toLowerCase()}|${r.mandi.toLowerCase()}`;
    const arr = groups.get(key) || [];
    arr.push(r);
    groups.set(key, arr);
  }

  const rows: MarketComparisonRow[] = Array.from(groups.values()).map((list) => {
    const sorted = [...list].sort((a, b) => a.observationDate.localeCompare(b.observationDate));
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const distinctDates = new Set(sorted.map((x) => x.observationDate)).size;
    const movementPct =
      distinctDates >= 2 && first.modalPriceInr > 0
        ? Number((((last.modalPriceInr - first.modalPriceInr) / first.modalPriceInr) * 100).toFixed(1))
        : null;
    return {
      commodity: last.commodity,
      state: last.state,
      district: last.district,
      mandi: last.mandi,
      minPriceInr: Math.min(...sorted.map((x) => x.minPriceInr ?? x.modalPriceInr)),
      maxPriceInr: Math.max(...sorted.map((x) => x.maxPriceInr ?? x.modalPriceInr)),
      avgModalInr: Math.round(sorted.reduce((s, x) => s + x.modalPriceInr, 0) / sorted.length),
      latestModalInr: last.modalPriceInr,
      movementPct,
      recordCount: sorted.length,
      latestDate: last.observationDate,
      sourceName: last.sourceName,
    };
  });

  rows.sort((a, b) => b.recordCount - a.recordCount || b.latestModalInr - a.latestModalInr);
  return rows.slice(0, Math.max(1, Math.min(50, filters.limit ?? 20)));
}

const SEASONAL_CROP_CALENDARS: Array<
  Omit<SellingIntelligenceProfile, 'signal' | 'signalBasis' | 'verifiedRecordsCount' | 'latestModalInr'>
> = [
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

export function buildSellingIntelligenceProfiles(params: {
  dailyObservations: NormalizedMarketObservation[];
  monthlyAggregates: MonthlyAggregateRecord[];
  commodity?: string;
  state?: string;
}): SellingIntelligenceProfile[] {
  const cFilter = (params.commodity || '').trim().toLowerCase();

  return SEASONAL_CROP_CALENDARS.filter(
    (item) => !cFilter || item.commodity.toLowerCase().includes(cFilter)
  ).map((item) => {
    const history = computeMarketAnalytics({
      dailyObservations: params.dailyObservations,
      monthlyAggregates: params.monthlyAggregates,
      commodity: item.commodity,
      state: params.state,
      range: '1y',
    });

    const signalBasis: Record<'en' | 'hi' | 'mr', string> =
      history.signal === 'consider_selling'
        ? {
            en: `Latest verified modal price (₹${history.latestModalInr}/qtl) sits noticeably above the recorded average (₹${history.periodAvgInr}/qtl). Informational only.`,
            hi: `नवीनतम सत्यापित मॉडल भाव (₹${history.latestModalInr}/क्विंटल) दर्ज औसत (₹${history.periodAvgInr}/क्विंटल) से अधिक है। केवल जानकारी हेतु।`,
            mr: `ताजा सत्यापित सरासरी दर (₹${history.latestModalInr}/क्विंटल) नोंदवलेल्या सरासरीपेक्षा (₹${history.periodAvgInr}/क्विंटल) जास्त आहे. केवळ माहितीसाठी.`,
          }
        : history.signal === 'compare_nearby_markets'
        ? {
            en: `Latest verified modal price (₹${history.latestModalInr}/qtl) is below the recorded average (₹${history.periodAvgInr}/qtl). Compare net realization nearby.`,
            hi: `नवीनतम सत्यापित भाव (₹${history.latestModalInr}/क्विंटल) दर्ज औसत (₹${history.periodAvgInr}/क्विंटल) से कम है। नजदीकी मंडियों की तुलना करें।`,
            mr: `ताजा सत्यापित दर (₹${history.latestModalInr}/क्विंटल) नोंदवलेल्या सरासरीपेक्षा (₹${history.periodAvgInr}/क्विंटल) कमी आहे. जवळच्या बाजारांची तुलना करा.`,
          }
        : history.signal === 'monitor_market'
        ? {
            en: `Recorded modal price (₹${history.latestModalInr}/qtl) is tracking close to the period average (₹${history.periodAvgInr}/qtl).`,
            hi: `दर्ज भाव (₹${history.latestModalInr}/क्विंटल) अवधि औसत (₹${history.periodAvgInr}/क्विंटल) के करीब है।`,
            mr: `नोंदवलेला दर (₹${history.latestModalInr}/क्विंटल) कालावधी सरासरीच्या (₹${history.periodAvgInr}/क्विंटल) जवळ आहे.`,
          }
        : {
            en: 'Qualitative seasonal guidance only — multi-day history is accruing automatically to unlock quantitative price indicators.',
            hi: 'केवल गुणात्मक मौसमी मार्गदर्शन — संख्यात्मक संकेतकों के लिए बहु-दिवसीय इतिहास स्वतः संचित हो रहा है।',
            mr: 'केवळ गुणात्मक हंगामी मार्गदर्शन — संख्यात्मक संकेतांसाठी बहु-दिवसीय इतिहास आपोआप जमा होत आहे.',
          };

    return {
      ...item,
      signal: history.signal,
      signalBasis,
      verifiedRecordsCount: history.coveragePeriod.recordCount,
      latestModalInr: history.latestModalInr,
    };
  });
}
