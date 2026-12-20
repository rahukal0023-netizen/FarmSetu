import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  Compass,
  ExternalLink,
  Info,
  RefreshCw,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { getLocaleTag, getUiStrings } from '../i18n';
import type {
  MarketComparisonRow,
  MarketHistoryPoint,
  MarketHistoryStats,
  MarketOutlookSummary,
  MarketPriceRecord,
  MarketRangeKey,
  MarketSeasonalityPoint,
  MarketSyncStatus,
  SellingIntelligenceProfile,
  SellingSignal,
  SupportedLanguage,
} from '../types/farmsetu';
import type { ResearchPrefillContext } from './ResearchRequestModal';

interface MarketIntelligenceSectionProps {
  language: SupportedLanguage;
  defaultState?: string;
  defaultDistrict?: string;
  onNavigateBuyers?: () => void;
  onOpenResearch?: (prefill: ResearchPrefillContext) => void;
}

type MarketTab = 'trends' | 'outlook' | 'compare' | 'selling';

interface MarketPricesResponse {
  status: MarketSyncStatus;
  records: MarketPriceRecord[];
  totalMatched: number;
  commodities: string[];
  states: string[];
  districts: string[];
  mandis: string[];
}

interface MarketHistoryResponse {
  status: MarketSyncStatus;
  commodity: string;
  range: MarketRangeKey;
  granularity?: 'daily' | 'monthly';
  points: MarketHistoryPoint[];
  stats: MarketHistoryStats;
  coveragePeriod?: {
    from: string | null;
    to: string | null;
    distinctDates: number;
    distinctMonths: number;
    recordCount: number;
    granularity: 'daily' | 'monthly';
  };
  sourcesUsed?: string[];
  timestamps?: {
    lastSyncAt: string | null;
    latestSourcePublicationDate: string | null;
    latestMarketObservationDate: string | null;
  };
  monthlySeasonality: MarketSeasonalityPoint[];
  outlook: MarketOutlookSummary;
  signal: SellingSignal;
  signalExplanation: string;
  latestModalInr: number | null;
  periodAvgInr: number | null;
}

const RANGE_OPTIONS: Array<{ key: MarketRangeKey; label: string }> = [
  { key: '1m', label: '1M' },
  { key: '3m', label: '3M' },
  { key: '6m', label: '6M' },
  { key: '1y', label: '1Y' },
  { key: '3y', label: '3Y' },
];

const OFFICIAL_PORTALS = [
  { name: 'AGMARKNET (Govt. of India)', url: 'https://agmarknet.gov.in/' },
  { name: 'eNAM National Market', url: 'https://www.enam.gov.in/web/' },
  { name: 'data.gov.in Open API', url: 'https://data.gov.in/' },
];

const formatInr = (value: number | null | undefined, locale: string): string => {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return `₹${Math.round(value).toLocaleString(locale)}`;
};

interface PriceChartProps {
  points: MarketHistoryPoint[];
  mode: 'line' | 'ohlc';
  locale: string;
  tapHint: string;
  historicalAvg?: number | null;
  outlook?: MarketOutlookSummary | null;
  historicalSeriesLabel: string;
  projectedBandLabel: string;
}

const HistoricalPriceSvgChart: React.FC<PriceChartProps> = ({
  points,
  mode,
  locale,
  tapHint,
  historicalAvg,
  outlook,
  historicalSeriesLabel,
  projectedBandLabel,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (points.length === 0) return null;

  const hasProjectedBand = Boolean(
    outlook?.available &&
      outlook.indicativeLowInr !== null &&
      outlook.indicativeHighInr !== null
  );

  const width = 760;
  const height = 270;
  const padLeft = 62;
  const padRight = hasProjectedBand ? 88 : 20;
  const padTop = 22;
  const padBottom = 40;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allLows = points.map((p) => (mode === 'ohlc' ? p.minPriceInr : p.avgModalPriceInr));
  const allHighs = points.map((p) => (mode === 'ohlc' ? p.maxPriceInr : p.avgModalPriceInr));
  if (hasProjectedBand && outlook?.indicativeLowInr !== null && outlook?.indicativeHighInr !== null) {
    allLows.push(outlook!.indicativeLowInr!);
    allHighs.push(outlook!.indicativeHighInr!);
  }
  const rawMin = Math.min(...allLows);
  const rawMax = Math.max(...allHighs);
  const padRange = Math.max(50, Math.round((rawMax - rawMin) * 0.14));
  const yMin = Math.max(0, rawMin - padRange);
  const yMax = rawMax + padRange;
  const ySpan = Math.max(1, yMax - yMin);

  const xFor = (i: number) =>
    points.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (points.length - 1)) * plotW;
  const yFor = (val: number) => padTop + plotH - ((val - yMin) / ySpan) * plotH;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => Math.round(yMin + ySpan * frac));
  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(p.avgModalPriceInr).toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${xFor(points.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${xFor(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const xStep = Math.max(1, Math.floor(points.length / 5));
  const activePoint = hoverIdx !== null && points[hoverIdx] ? points[hoverIdx] : points[points.length - 1];

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#3B4C40] bg-[#FAF9F5] border border-[#E3E6DE] rounded-xl px-3 py-2">
        <div className="font-mono-tabular flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-bold text-[#18291E]">{activePoint.date}</span>
          <span>Modal: {formatInr(activePoint.avgModalPriceInr, locale)}</span>
          <span>Min: {formatInr(activePoint.minPriceInr, locale)}</span>
          <span>Max: {formatInr(activePoint.maxPriceInr, locale)}</span>
          <span className="text-[#607064]">n={activePoint.sampleCount}</span>
        </div>
        <span className="text-[11px] text-[#607064]">{tapHint}</span>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#3B4C40]">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-4 h-0.5 bg-[#166534]" />
          <span>{historicalSeriesLabel}</span>
        </span>
        {historicalAvg !== null && historicalAvg !== undefined && (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-4 border-t border-dashed border-[#4E5D52]" />
            <span>Avg: {formatInr(historicalAvg, locale)}</span>
          </span>
        )}
        {hasProjectedBand && (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3.5 h-2.5 rounded-sm bg-[#FEF3C7] border border-dashed border-[#B45309]" />
            <span>{projectedBandLabel}</span>
          </span>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[320px] select-none"
          role="img"
          aria-label="Historical crop price chart"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Horizontal grid & Y axis labels */}
          {yTicks.map((tick) => {
            const y = yFor(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - (hasProjectedBand ? 18 : padRight)}
                  y2={y}
                  stroke="#E3E6DE"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#607064"
                  className="font-mono-tabular"
                >
                  ₹{tick.toLocaleString(locale)}
                </text>
              </g>
            );
          })}

          {/* Historical Average Reference Line */}
          {historicalAvg !== null && historicalAvg !== undefined && Number.isFinite(historicalAvg) && (
            <line
              x1={padLeft}
              y1={yFor(historicalAvg)}
              x2={padLeft + plotW}
              y2={yFor(historicalAvg)}
              stroke="#4E5D52"
              strokeWidth="1.2"
              strokeDasharray="5 4"
              strokeOpacity="0.7"
            />
          )}

          {mode === 'line' ? (
            <>
              {areaPath && <path d={areaPath} fill="#166534" fillOpacity="0.08" />}
              <path
                d={linePath}
                fill="none"
                stroke="#166534"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {points.map((p, i) => (
                <circle
                  key={p.date}
                  cx={xFor(i)}
                  cy={yFor(p.avgModalPriceInr)}
                  r={hoverIdx === i ? 6 : points.length === 1 ? 7 : 3.2}
                  fill={hoverIdx === i ? '#14532D' : '#166534'}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
              ))}
            </>
          ) : (
            points.map((p, i) => {
              const x = xFor(i);
              const yLow = yFor(p.minPriceInr);
              const yHigh = yFor(p.maxPriceInr);
              const yModal = yFor(p.avgModalPriceInr);
              const yOpen = yFor(p.openPriceInr);
              const boxTop = Math.min(yOpen, yModal);
              const boxH = Math.max(4, Math.abs(yOpen - yModal));
              const isUp = p.closePriceInr >= p.openPriceInr;
              const colW = Math.min(20, Math.max(6, Math.floor(plotW / Math.max(points.length * 2, 1))));
              return (
                <g key={p.date}>
                  <line x1={x} y1={yHigh} x2={x} y2={yLow} stroke={isUp ? '#166534' : '#B45309'} strokeWidth="1.8" />
                  <rect
                    x={x - colW / 2}
                    y={boxTop}
                    width={colW}
                    height={boxH}
                    rx="1.5"
                    fill={isUp ? '#166534' : '#B45309'}
                    fillOpacity="0.85"
                  />
                </g>
              );
            })
          )}

          {/* Visually Distinct Indicative Outlook Band (Right Side, Dashed Amber) */}
          {hasProjectedBand && outlook?.indicativeLowInr !== null && outlook?.indicativeHighInr !== null && (
            <g>
              <line
                x1={padLeft + plotW + 6}
                y1={padTop}
                x2={padLeft + plotW + 6}
                y2={padTop + plotH}
                stroke="#CBD5C5"
                strokeDasharray="3 3"
              />
              <rect
                x={padLeft + plotW + 12}
                y={yFor(outlook!.indicativeHighInr!)}
                width={58}
                height={Math.max(8, yFor(outlook!.indicativeLowInr!) - yFor(outlook!.indicativeHighInr!))}
                rx="4"
                fill="#FEF3C7"
                fillOpacity="0.85"
                stroke="#B45309"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text
                x={padLeft + plotW + 41}
                y={height - 12}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="600"
                fill="#92400E"
              >
                Outlook
              </text>
            </g>
          )}

          {/* X axis labels */}
          {points.map((p, i) => {
            if (i !== 0 && i !== points.length - 1 && i % xStep !== 0) return null;
            return (
              <text
                key={`lbl-${p.date}`}
                x={xFor(i)}
                y={height - 12}
                textAnchor="middle"
                fontSize="10"
                fill="#607064"
                className="font-mono-tabular"
              >
                {p.granularity === 'monthly' ? p.date.slice(0, 7) : p.date.slice(5)}
              </text>
            );
          })}

          {/* Transparent hit targets for hover / tap */}
          {points.map((p, i) => {
            const bandW = points.length === 1 ? plotW : plotW / (points.length - 1);
            return (
              <rect
                key={`hit-${p.date}`}
                x={Math.max(padLeft, xFor(i) - bandW / 2)}
                y={padTop}
                width={bandW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
                onClick={() => setHoverIdx(i)}
                className="cursor-crosshair"
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export const MarketIntelligenceSection: React.FC<MarketIntelligenceSectionProps> = ({
  language,
  defaultState,
  defaultDistrict,
  onNavigateBuyers,
  onOpenResearch,
}) => {
  const s = getUiStrings(language);
  const m = s.market;
  const locale = getLocaleTag(language);

  const [activeTab, setActiveTab] = useState<MarketTab>('trends');
  const [status, setStatus] = useState<MarketSyncStatus | null>(null);
  const [records, setRecords] = useState<MarketPriceRecord[]>([]);
  const [commodities, setCommodities] = useState<string[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [mandis, setMandis] = useState<string[]>([]);
  const [compareRows, setCompareRows] = useState<MarketComparisonRow[]>([]);
  const [sellingProfiles, setSellingProfiles] = useState<SellingIntelligenceProfile[]>([]);
  const [historyData, setHistoryData] = useState<MarketHistoryResponse | null>(null);

  const [commodityFilter, setCommodityFilter] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [stateInitialized, setStateInitialized] = useState(false);
  const [districtFilter, setDistrictFilter] = useState('');
  const [mandiFilter, setMandiFilter] = useState('');
  const [range, setRange] = useState<MarketRangeKey>('1m');
  const [granularity, setGranularity] = useState<'auto' | 'daily' | 'monthly'>('auto');
  const [chartMode, setChartMode] = useState<'line' | 'ohlc'>('line');
  const [loading, setLoading] = useState(false);

  // Indicative Net Realization Calculator state
  const [calcQty, setCalcQty] = useState('20');
  const [calcPrice, setCalcPrice] = useState('4500');
  const [calcTransport, setCalcTransport] = useState('1800');
  const [calcHandling, setCalcHandling] = useState('600');
  const [calcCommPct, setCalcCommPct] = useState('1.5');
  const [calcOther, setCalcOther] = useState('300');

  // Expanded Selling Intelligence card
  const [expandedCrop, setExpandedCrop] = useState<string | null>('Soybean');

  const loadMarketData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (commodityFilter.trim()) qs.set('commodity', commodityFilter.trim());
      if (stateFilter) qs.set('state', stateFilter);
      if (districtFilter) qs.set('district', districtFilter);
      if (mandiFilter) qs.set('mandi', mandiFilter);

      const histQs = new URLSearchParams(qs);
      histQs.set('range', range);
      histQs.set('granularity', granularity);

      const cmpQs = new URLSearchParams();
      if (commodityFilter.trim()) cmpQs.set('commodity', commodityFilter.trim());
      if (stateFilter) cmpQs.set('state', stateFilter);

      const [pricesResp, histResp, cmpResp, sellResp] = await Promise.all([
        fetch(`/api/market/prices?${qs.toString()}`),
        fetch(`/api/market/history?${histQs.toString()}`),
        fetch(`/api/market/compare?${cmpQs.toString()}`),
        fetch(`/api/market/selling-intelligence?${cmpQs.toString()}`),
      ]);

      if (pricesResp.ok) {
        const pd = (await pricesResp.json()) as MarketPricesResponse;
        setStatus(pd.status);
        setRecords(pd.records || []);
        setCommodities(pd.commodities || []);
        setStates(pd.states || []);
        setDistricts(pd.districts || []);
        setMandis(pd.mandis || []);
        if (!stateInitialized && (pd.states || []).length > 0) {
          setStateInitialized(true);
          if (defaultState && pd.states.includes(defaultState)) {
            setStateFilter(defaultState);
          } else if (pd.states.includes('Maharashtra')) {
            setStateFilter('Maharashtra');
          }
        }
      }
      if (histResp.ok) {
        const hd = (await histResp.json()) as MarketHistoryResponse;
        setHistoryData(hd);
        if (!hd.stats.hasOhlcSpread && chartMode === 'ohlc') {
          setChartMode('line');
        }
      }
      if (cmpResp.ok) {
        const cd = (await cmpResp.json()) as { rows: MarketComparisonRow[] };
        setCompareRows(cd.rows || []);
      }
      if (sellResp.ok) {
        const sd = (await sellResp.json()) as { profiles: SellingIntelligenceProfile[] };
        setSellingProfiles(sd.profiles || []);
      }
    } catch {
      // Preserve last loaded state safely
    } finally {
      setLoading(false);
    }
  }, [commodityFilter, stateFilter, districtFilter, mandiFilter, range, granularity, chartMode, stateInitialized, defaultState]);

  useEffect(() => {
    loadMarketData();
  }, [loadMarketData]);

  const netCalc = useMemo(() => {
    const qty = Math.max(0, Number(calcQty) || 0);
    const price = Math.max(0, Number(calcPrice) || 0);
    const transport = Math.max(0, Number(calcTransport) || 0);
    const handling = Math.max(0, Number(calcHandling) || 0);
    const commPct = Math.max(0, Math.min(25, Number(calcCommPct) || 0));
    const other = Math.max(0, Number(calcOther) || 0);
    const gross = qty * price;
    const comm = (gross * commPct) / 100;
    const deductions = transport + handling + comm + other;
    const net = gross - deductions;
    const perQtl = qty > 0 ? net / qty : 0;
    return { gross, deductions, net, perQtl, comm };
  }, [calcQty, calcPrice, calcTransport, calcHandling, calcCommPct, calcOther]);

  const signalBadge = (signal: SellingSignal) => {
    switch (signal) {
      case 'consider_selling':
        return {
          label: m.selling.signalConsider,
          cls: 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]',
        };
      case 'monitor_market':
        return {
          label: m.selling.signalMonitor,
          cls: 'bg-[#F4F6F1] border-[#CED6C8] text-[#3B4C40]',
        };
      case 'compare_nearby_markets':
        return {
          label: m.selling.signalCompare,
          cls: 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]',
        };
      default:
        return {
          label: m.selling.signalInsufficient,
          cls: 'bg-[#F8FAFC] border-[#CBD5E1] text-[#475569]',
        };
    }
  };

  const confidenceLabel = (c: MarketOutlookSummary['confidence']) => {
    if (c === 'high') return m.outlook.confidenceHigh;
    if (c === 'moderate') return m.outlook.confidenceModerate;
    if (c === 'low') return m.outlook.confidenceLow;
    return m.outlook.confidenceUnavailable;
  };

  const stats = historyData?.stats;
  const outlook = historyData?.outlook;
  const points = historyData?.points || [];
  const seasonality = historyData?.monthlySeasonality || [];
  const maxSeasonalVal = seasonality.length ? Math.max(...seasonality.map((x) => x.avgModalInr)) : 1;

  return (
    <section id="market" className="py-8 sm:py-12 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs font-semibold text-[#166534]">{m.eyebrow}</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">{m.title}</h1>
            <p className="text-sm sm:text-base text-[#4E5D52] leading-relaxed">{m.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={loadMarketData}
            disabled={loading}
            className="min-h-[42px] px-4 rounded-xl border border-[#CED6C8] bg-white text-sm font-semibold text-[#18291E] hover:bg-[#F2F4EF] inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{m.refreshDataBtn}</span>
          </button>
        </div>

        {/* Prominent Verbatim Disclaimer (Task 7) */}
        <div
          role="note"
          className="rounded-2xl border border-[#CBD5C5] bg-[#F4F6F1] p-4 sm:p-5 flex items-start gap-3"
        >
          <ShieldAlert className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm text-[#2E3F33] leading-relaxed">
            <p className="font-bold text-[#18291E]">{m.disclaimerTitle}</p>
            <p>{m.disclaimerText}</p>
          </div>
        </div>

        {/* Source Availability & 3 Distinct Timestamps Strip */}
        <div className="rounded-2xl border border-[#DCE2D7] bg-white px-4 py-3.5 space-y-3 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="space-y-0.5">
              <p className="font-semibold text-[#18291E] flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#166534]" />
                <span>{m.sourceStripTitle}</span>
              </p>
              <p className="text-[#4E5D52]">
                {status?.configured ? m.sourceAutoSyncConnected : m.sourceAutoSyncNote}
              </p>
            </div>
            <div className="text-[#3B4C40] font-mono-tabular shrink-0 flex flex-wrap gap-x-3 gap-y-1">
              <span>
                {m.granularityDaily}: <strong className="text-[#18291E]">{status?.dailyCount ?? status?.recordCount ?? 0}</strong>
              </span>
              <span>
                {m.granularityMonthly}: <strong className="text-[#18291E]">{status?.monthlyCount ?? 0}</strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[#ECEFE8] font-mono-tabular">
            <div className="rounded-lg bg-[#FAF9F5] px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-[#607064]">{m.tsLastSync}</span>
              <strong className="text-[#18291E]">
                {status?.lastSyncAt || status?.lastSuccessAt
                  ? new Date(status.lastSyncAt || status.lastSuccessAt!).toLocaleString(locale)
                  : m.notUpdatedYet}
              </strong>
            </div>
            <div className="rounded-lg bg-[#FAF9F5] px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-[#607064]">{m.tsSourcePublished}</span>
              <strong className="text-[#18291E]">
                {status?.latestSourcePublicationDate
                  ? new Date(status.latestSourcePublicationDate).toLocaleDateString(locale)
                  : '—'}
              </strong>
            </div>
            <div className="rounded-lg bg-[#FAF9F5] px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-[#607064]">{m.tsLatestObservation}</span>
              <strong className="text-[#166534]">
                {status?.latestMarketObservationDate || '—'}
              </strong>
            </div>
          </div>

          {status?.sources && status.sources.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {status.sources.map((src) => {
                const modeLabel =
                  src.accessMode === 'api_key_full'
                    ? m.sourceModeFull
                    : src.accessMode === 'public_sample'
                    ? m.sourceModeSample
                    : src.accessMode === 'auth_required'
                    ? m.sourceModeAuthRequired
                    : m.sourceModeManual;
                const badgeCls =
                  src.status === 'available' || src.status === 'public_sample'
                    ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                    : src.status === 'error'
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#475569]';
                return (
                  <span
                    key={src.id}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium ${badgeCls}`}
                    title={src.message}
                  >
                    <strong>{src.name}</strong>
                    <span className="opacity-80">· {modeLabel}</span>
                    {src.recordCount > 0 && <span className="font-mono-tabular">({src.recordCount})</span>}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Data Category Legend (A / B / C) */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] sm:text-xs font-medium text-[#3B4C40]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#166534]" />
            {m.legend.verified}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#B45309]" />
            {m.legend.indicative}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#94A3B8]" />
            {m.legend.unavailable}
          </span>
        </div>

        {/* Primary Module Tabs */}
        <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="inline-flex min-w-full sm:min-w-0 p-1 rounded-xl bg-[#E3E7DD] gap-1">
            {(
              [
                { id: 'trends', label: m.tabs.trends, icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
                { id: 'outlook', label: m.tabs.outlook, icon: <Compass className="w-4 h-4 shrink-0" /> },
                { id: 'compare', label: m.tabs.compare, icon: <Calculator className="w-4 h-4 shrink-0" /> },
                { id: 'selling', label: m.tabs.selling, icon: <TrendingUp className="w-4 h-4 shrink-0" /> },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white text-[#166534] shadow-sm'
                    : 'text-[#3B4C40] hover:text-[#18291E]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Filters Row (visible on Trends, Outlook, Compare) */}
        {activeTab !== 'selling' && (
          <div className="rounded-2xl border border-[#DCE2D7] bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-[#3B4C40]">{m.filters.crop}</label>
              <input
                type="text"
                list="market-commodities-list"
                value={commodityFilter}
                onChange={(e) => setCommodityFilter(e.target.value)}
                placeholder={m.filters.searchPlaceholder}
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E]"
              />
              <datalist id="market-commodities-list">
                {commodities.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-[#3B4C40]">{m.filters.state}</label>
              <select
                value={stateFilter}
                onChange={(e) => {
                  setStateFilter(e.target.value);
                  setDistrictFilter('');
                  setMandiFilter('');
                }}
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E]"
              >
                <option value="">{s.common.allStates}</option>
                {states.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-[#3B4C40]">{m.filters.district}</label>
              <select
                value={districtFilter}
                onChange={(e) => {
                  setDistrictFilter(e.target.value);
                  setMandiFilter('');
                }}
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E]"
              >
                <option value="">{s.common.allDistricts}</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-[#3B4C40]">{m.filters.mandi}</label>
              <select
                value={mandiFilter}
                onChange={(e) => setMandiFilter(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E]"
              >
                <option value="">{s.common.allMandis}</option>
                {mandis.map((md) => (
                  <option key={md} value={md}>
                    {md}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* TAB 1: PRICE TRENDS */}
        {activeTab === 'trends' && (
          <div className="space-y-6">
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              <div className="rounded-xl border border-[#DCE2D7] bg-white p-3 space-y-1">
                <p className="text-[11px] text-[#4E5D52]">{m.stats.avgPrice}</p>
                <p className="text-base font-bold font-mono-tabular text-[#18291E]">
                  {formatInr(stats?.avgInr, locale)}
                </p>
                <p className="text-[10px] text-[#607064]">{m.stats.perQtl}</p>
              </div>
              <div className="rounded-xl border border-[#DCE2D7] bg-white p-3 space-y-1">
                <p className="text-[11px] text-[#4E5D52]">{m.stats.minPrice}</p>
                <p className="text-base font-bold font-mono-tabular text-[#18291E]">
                  {formatInr(stats?.minInr, locale)}
                </p>
                <p className="text-[10px] text-[#607064]">{m.stats.perQtl}</p>
              </div>
              <div className="rounded-xl border border-[#DCE2D7] bg-white p-3 space-y-1">
                <p className="text-[11px] text-[#4E5D52]">{m.stats.maxPrice}</p>
                <p className="text-base font-bold font-mono-tabular text-[#18291E]">
                  {formatInr(stats?.maxInr, locale)}
                </p>
                <p className="text-[10px] text-[#607064]">{m.stats.perQtl}</p>
              </div>
              <div className="rounded-xl border border-[#DCE2D7] bg-white p-3 space-y-1">
                <p className="text-[11px] text-[#4E5D52]">{m.stats.movement}</p>
                <p
                  className={`text-base font-bold font-mono-tabular flex items-center gap-1 ${
                    stats?.movementPct !== null && stats?.movementPct !== undefined
                      ? stats.movementPct > 0
                        ? 'text-[#166534]'
                        : stats.movementPct < 0
                        ? 'text-[#B45309]'
                        : 'text-[#18291E]'
                      : 'text-[#18291E]'
                  }`}
                >
                  {stats?.movementPct !== null && stats?.movementPct !== undefined ? (
                    <>
                      {stats.movementPct > 0 && <TrendingUp className="w-3.5 h-3.5" />}
                      {stats.movementPct < 0 && <TrendingDown className="w-3.5 h-3.5" />}
                      <span>
                        {stats.movementPct > 0 ? '+' : ''}
                        {stats.movementPct}%
                      </span>
                    </>
                  ) : (
                    '—'
                  )}
                </p>
                <p className="text-[10px] text-[#607064]">{range.toUpperCase()}</p>
              </div>
              <div className="rounded-xl border border-[#DCE2D7] bg-white p-3 space-y-1">
                <p className="text-[11px] text-[#4E5D52]">{m.stats.momChange}</p>
                <p className="text-base font-bold font-mono-tabular text-[#18291E]">
                  {stats?.momChangePct !== null && stats?.momChangePct !== undefined
                    ? `${stats.momChangePct > 0 ? '+' : ''}${stats.momChangePct}%`
                    : '—'}
                </p>
                <p className="text-[10px] text-[#607064]">MoM</p>
              </div>
              <div className="rounded-xl border border-[#DCE2D7] bg-white p-3 space-y-1">
                <p className="text-[11px] text-[#4E5D52]">{m.stats.yoyChange}</p>
                <p className="text-base font-bold font-mono-tabular text-[#18291E]">
                  {stats?.yoyChangePct !== null && stats?.yoyChangePct !== undefined
                    ? `${stats.yoyChangePct > 0 ? '+' : ''}${stats.yoyChangePct}%`
                    : '—'}
                </p>
                <p className="text-[10px] text-[#607064]">YoY</p>
              </div>
              <div className="rounded-xl border border-[#DCE2D7] bg-white p-3 space-y-1">
                <p className="text-[11px] text-[#4E5D52]">{m.stats.volatility}</p>
                <p className="text-base font-bold font-mono-tabular text-[#18291E]">
                  {stats?.volatilityPct !== null && stats?.volatilityPct !== undefined
                    ? `${stats.volatilityPct}%`
                    : '—'}
                </p>
                <p className="text-[10px] text-[#607064]">CV %</p>
              </div>
              <div className="rounded-xl border border-[#DCE2D7] bg-white p-3 space-y-1">
                <p className="text-[11px] text-[#4E5D52]">{m.stats.tradingDates}</p>
                <p className="text-base font-bold font-mono-tabular text-[#18291E]">
                  {stats?.tradingDates ?? 0}
                </p>
                <p className="text-[10px] text-[#166534] capitalize">
                  {historyData?.granularity === 'monthly' ? m.granularityMonthly : m.granularityDaily}
                </p>
              </div>
            </div>

            {/* Interactive Chart Card */}
            <div className="rounded-2xl border border-[#DCE2D7] bg-white p-4 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h2 className="text-base sm:text-lg font-bold text-[#18291E]">{m.chart.title}</h2>
                  {historyData?.coveragePeriod?.from && (
                    <p className="text-[11px] text-[#607064] font-mono-tabular">
                      {m.coverageLabel}: {historyData.coveragePeriod.from} → {historyData.coveragePeriod.to} (
                      {historyData.coveragePeriod.recordCount} {historyData.coveragePeriod.granularity})
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {/* Granularity Selector (strict daily vs monthly separation) */}
                  <div className="inline-flex rounded-lg border border-[#CED6C8] bg-[#FAF9F5] p-0.5 text-xs">
                    {(
                      [
                        { k: 'auto', lbl: m.granularityAuto },
                        { k: 'daily', lbl: m.granularityDaily },
                        { k: 'monthly', lbl: m.granularityMonthly },
                      ] as const
                    ).map((g) => (
                      <button
                        key={g.k}
                        type="button"
                        onClick={() => setGranularity(g.k)}
                        className={`px-2 py-1 rounded-md font-semibold cursor-pointer ${
                          granularity === g.k ? 'bg-[#18291E] text-white' : 'text-[#3B4C40]'
                        }`}
                      >
                        {g.lbl}
                      </button>
                    ))}
                  </div>
                  {/* Range Selector */}
                  <div className="inline-flex rounded-lg border border-[#CED6C8] bg-[#FAF9F5] p-0.5 text-xs">
                    {RANGE_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setRange(opt.key)}
                        className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                          range === opt.key
                            ? 'bg-[#166534] text-white'
                            : 'text-[#3B4C40] hover:bg-[#ECEFE8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {/* Line / OHLC Toggle */}
                  {stats?.hasOhlcSpread && (
                    <div className="inline-flex rounded-lg border border-[#CED6C8] bg-[#FAF9F5] p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setChartMode('line')}
                        className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                          chartMode === 'line' ? 'bg-[#18291E] text-white' : 'text-[#3B4C40]'
                        }`}
                      >
                        {m.filters.chartModeLine}
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartMode('ohlc')}
                        className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                          chartMode === 'ohlc' ? 'bg-[#18291E] text-white' : 'text-[#3B4C40]'
                        }`}
                      >
                        {m.filters.chartModeCandle}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {points.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#CBD5C5] bg-[#FAF9F5] py-10 px-5 text-center space-y-2">
                  <BarChart3 className="w-8 h-8 text-[#94A3B8] mx-auto" />
                  <p className="text-sm font-bold text-[#18291E]">{m.chart.noDataTitle}</p>
                  <p className="text-xs sm:text-sm text-[#4E5D52] max-w-xl mx-auto leading-relaxed">
                    {m.chart.noDataBody}
                  </p>
                </div>
              ) : (
                <>
                  <HistoricalPriceSvgChart
                    points={points}
                    mode={chartMode}
                    locale={locale}
                    tapHint={m.chart.tapHint}
                    historicalAvg={stats?.avgInr}
                    outlook={outlook}
                    historicalSeriesLabel={m.chart.historicalSeriesLabel}
                    projectedBandLabel={m.chart.projectedBandLabel}
                  />
                  <p className="text-[11px] text-[#607064]">
                    {chartMode === 'ohlc' ? m.chart.candleNote : m.chart.lineNote}
                  </p>
                </>
              )}
            </div>

            {/* Monthly Seasonal Pattern */}
            <div className="rounded-2xl border border-[#DCE2D7] bg-white p-4 sm:p-6 space-y-3">
              <h3 className="text-sm sm:text-base font-bold text-[#18291E]">{m.chart.seasonalTitle}</h3>
              {seasonality.length < 2 ? (
                <p className="text-xs text-[#607064]">{m.chart.seasonalNeedMore}</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-2 items-end pt-3">
                  {seasonality.map((pt) => {
                    const pct = Math.max(14, Math.round((pt.avgModalInr / maxSeasonalVal) * 100));
                    return (
                      <div key={pt.monthIndex} className="flex flex-col items-center gap-1 text-[11px]">
                        <span className="font-mono-tabular font-semibold text-[#18291E]">
                          ₹{Math.round(pt.avgModalInr / 100) * 100}
                        </span>
                        <div className="w-full h-24 rounded-lg bg-[#F4F6F1] flex items-end overflow-hidden">
                          <div
                            className="w-full bg-[#166534] rounded-t"
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[#4E5D52] font-medium">{pt.month}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Verified Records Table */}
            <div className="rounded-2xl border border-[#DCE2D7] bg-white overflow-hidden">
              <div className="px-4 sm:px-5 py-3.5 border-b border-[#E3E6DE] bg-[#FAF9F5]">
                <h3 className="text-sm font-bold text-[#18291E]">
                  {m.table.title} ({records.length})
                </h3>
              </div>
              {records.length === 0 ? (
                <div className="p-6 text-center space-y-1">
                  <p className="text-sm font-semibold text-[#18291E]">{m.table.emptyTitle}</p>
                  <p className="text-xs text-[#4E5D52]">{m.table.emptyBody}</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse min-w-[600px]">
                    <thead className="bg-[#F4F6F1] text-[#3B4C40]">
                      <tr>
                        <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE]">{m.table.colCommodity}</th>
                        <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE]">{m.table.colMandi}</th>
                        <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE] text-right">{m.table.colMin}</th>
                        <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE] text-right">{m.table.colModal}</th>
                        <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE] text-right">{m.table.colMax}</th>
                        <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE]">{m.table.colDate}</th>
                        <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE]">{m.table.colSource}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEFE8]">
                      {records.map((r) => (
                        <tr key={r.id} className="hover:bg-[#FAF9F5]">
                          <td className="py-2.5 px-4 font-semibold text-[#18291E]">{r.commodity}</td>
                          <td className="py-2.5 px-4 text-[#3B4C40]">
                            {r.mandi}, {r.district}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono-tabular">{formatInr(r.minPriceInr, locale)}</td>
                          <td className="py-2.5 px-4 text-right font-mono-tabular font-bold text-[#166534]">
                            {formatInr(r.modalPriceInr, locale)}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono-tabular">{formatInr(r.maxPriceInr, locale)}</td>
                          <td className="py-2.5 px-4 font-mono-tabular text-[#4E5D52]">{r.arrivalDate}</td>
                          <td className="py-2.5 px-4 text-[11px] text-[#607064]">{r.source}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: INDICATIVE PRICE OUTLOOK */}
        {activeTab === 'outlook' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-[#DCE2D7] bg-white p-5 sm:p-6 space-y-2">
              <h2 className="text-lg font-bold text-[#18291E]">{m.outlook.title}</h2>
              <p className="text-sm text-[#4E5D52]">{m.outlook.subtitle}</p>
            </div>

            {!outlook?.available ? (
              <div className="rounded-2xl border border-dashed border-[#CBD5C5] bg-[#FAF9F5] p-8 text-center space-y-2">
                <Compass className="w-8 h-8 text-[#94A3B8] mx-auto" />
                <h3 className="text-base font-bold text-[#18291E]">{m.outlook.insufficientTitle}</h3>
                <p className="text-xs sm:text-sm text-[#4E5D52] max-w-2xl mx-auto leading-relaxed">
                  {m.outlook.insufficientBody}
                </p>
                <p className="text-[11px] text-[#607064] pt-1 font-mono-tabular">
                  {m.stats.tradingDates}: {outlook?.tradingDates ?? 0} / 5
                </p>
                {outlook?.arrivalContext && (
                  <p className="text-[11px] text-[#607064] max-w-xl mx-auto">{outlook.arrivalContext}</p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-5 space-y-2">
                  <p className="text-xs font-bold text-[#166534]">{m.legend.verified}</p>
                  <p className="text-xs text-[#3B4C40]">{m.outlook.historicalRange}</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#18291E]">
                    {formatInr(outlook.historicalMinInr, locale)} – {formatInr(outlook.historicalMaxInr, locale)}
                  </p>
                  <p className="text-xs text-[#4E5D52] font-mono-tabular">
                    {m.stats.avgPrice}: {formatInr(outlook.historicalAvgInr, locale)} · {m.stats.tradingDates}:{' '}
                    {outlook.tradingDates}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5 space-y-2">
                  <p className="text-xs font-bold text-[#92400E]">{m.legend.indicative}</p>
                  <p className="text-xs text-[#78350F]">{m.outlook.estimatedRange}</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#18291E]">
                    {formatInr(outlook.indicativeLowInr, locale)} – {formatInr(outlook.indicativeHighInr, locale)}
                  </p>
                  <p className="text-xs text-[#78350F]">
                    {m.outlook.confidence}: <strong>{confidenceLabel(outlook.confidence)}</strong> ·{' '}
                    {m.outlook.recentMovement}: <strong className="capitalize">{outlook.recentTrend}</strong>
                  </p>
                </div>

                <div className="md:col-span-2 rounded-2xl border border-[#DCE2D7] bg-white p-5 space-y-3 text-xs sm:text-sm text-[#3B4C40]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <p className="font-bold text-[#18291E]">{m.outlook.forecastPeriodLabel}</p>
                      <p>{outlook.forecastPeriod || 'Next 14–30 days (indicative)'}</p>
                    </div>
                    <div>
                      <p className="font-bold text-[#18291E]">{m.outlook.dataCoverageLabel}</p>
                      <p className="font-mono-tabular">
                        {outlook.historicalCoverage?.from || '—'} → {outlook.historicalCoverage?.to || '—'} (
                        {outlook.historicalCoverage?.recordCount ?? outlook.tradingDates} records)
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="font-bold text-[#18291E]">{m.outlook.methodUsedLabel}</p>
                    <p className="leading-relaxed">{outlook.methodUsed}</p>
                  </div>
                  {outlook.assumptions && outlook.assumptions.length > 0 && (
                    <div>
                      <p className="font-bold text-[#18291E]">{m.outlook.assumptionsLabel}</p>
                      <ul className="list-disc pl-5 space-y-0.5 text-xs">
                        {outlook.assumptions.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {outlook.marketRisks && outlook.marketRisks.length > 0 && (
                    <div>
                      <p className="font-bold text-[#18291E]">{m.outlook.marketRisksLabel}</p>
                      <ul className="list-disc pl-5 space-y-0.5 text-xs">
                        {outlook.marketRisks.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {outlook.arrivalContext && (
                    <p className="text-xs text-[#607064]">{outlook.arrivalContext}</p>
                  )}
                  <p className="text-xs text-[#92400E] font-medium pt-1">{m.outlook.notGuaranteedNote}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CROP COMPARISON & NET REALIZATION CALCULATOR */}
        {activeTab === 'compare' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#DCE2D7] bg-white overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-[#E3E6DE] bg-[#FAF9F5] space-y-1">
                <h2 className="text-base sm:text-lg font-bold text-[#18291E]">{m.compare.title}</h2>
                <p className="text-xs sm:text-sm text-[#4E5D52]">{m.compare.subtitle}</p>
              </div>
              {compareRows.length === 0 ? (
                <p className="p-6 text-xs sm:text-sm text-[#4E5D52] text-center">{m.compare.noRecordsNote}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse min-w-[620px]">
                    <thead className="bg-[#F4F6F1] text-[#3B4C40]">
                      <tr>
                        <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE]">{m.compare.colCrop}</th>
                        <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE]">{m.compare.colLocation}</th>
                        <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE] text-right">{m.compare.colRange}</th>
                        <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE] text-right">{m.compare.colAvg}</th>
                        <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE] text-right">{m.compare.colMovement}</th>
                        <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE] text-right">{m.compare.colRecords}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEFE8]">
                      {compareRows.map((row) => (
                        <tr key={`${row.commodity}-${row.mandi}-${row.district}`}>
                          <td className="py-2.5 px-4 font-semibold text-[#18291E]">{row.commodity}</td>
                          <td className="py-2.5 px-4 text-[#3B4C40]">
                            {row.mandi}, {row.district}, {row.state}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono-tabular">
                            {formatInr(row.minPriceInr, locale)} – {formatInr(row.maxPriceInr, locale)}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono-tabular font-bold text-[#166534]">
                            {formatInr(row.avgModalInr, locale)}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono-tabular">
                            {row.movementPct !== null ? `${row.movementPct > 0 ? '+' : ''}${row.movementPct}%` : '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono-tabular text-[#607064]">{row.recordCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Indicative Net Realization Calculator */}
            <div className="rounded-2xl border border-[#DCE2D7] bg-white p-5 sm:p-6 space-y-4">
              <div className="space-y-1">
                <h3 className="text-base sm:text-lg font-bold text-[#18291E] flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-[#166534]" />
                  <span>{m.compare.calcTitle}</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#4E5D52]">{m.compare.calcSubtitle}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-[#3B4C40]">{m.compare.qtyQtl}</span>
                  <input
                    type="number"
                    min="0"
                    value={calcQty}
                    onChange={(e) => setCalcQty(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] font-mono-tabular text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#3B4C40]">{m.compare.estPriceQtl}</span>
                  <input
                    type="number"
                    min="0"
                    value={calcPrice}
                    onChange={(e) => setCalcPrice(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] font-mono-tabular text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#3B4C40]">{m.compare.transport}</span>
                  <input
                    type="number"
                    min="0"
                    value={calcTransport}
                    onChange={(e) => setCalcTransport(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] font-mono-tabular text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#3B4C40]">{m.compare.handling}</span>
                  <input
                    type="number"
                    min="0"
                    value={calcHandling}
                    onChange={(e) => setCalcHandling(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] font-mono-tabular text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#3B4C40]">{m.compare.commissionPct}</span>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={calcCommPct}
                    onChange={(e) => setCalcCommPct(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] font-mono-tabular text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#3B4C40]">{m.compare.otherExpenses}</span>
                  <input
                    type="number"
                    min="0"
                    value={calcOther}
                    onChange={(e) => setCalcOther(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] font-mono-tabular text-sm"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                <div className="rounded-xl bg-[#FAF9F5] border border-[#E3E6DE] p-3.5">
                  <p className="text-[11px] text-[#4E5D52]">{m.compare.grossRevenue}</p>
                  <p className="text-lg font-bold font-mono-tabular text-[#18291E]">
                    {formatInr(netCalc.gross, locale)}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF9F5] border border-[#E3E6DE] p-3.5">
                  <p className="text-[11px] text-[#4E5D52]">{m.compare.totalDeductions}</p>
                  <p className="text-lg font-bold font-mono-tabular text-[#B45309]">
                    {formatInr(netCalc.deductions, locale)}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] p-3.5">
                  <p className="text-[11px] text-[#166534] font-semibold">{m.compare.netRealization}</p>
                  <p className="text-lg font-bold font-mono-tabular text-[#166534]">
                    {formatInr(netCalc.net, locale)}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F4F6F1] border border-[#DCE2D7] p-3.5">
                  <p className="text-[11px] text-[#3B4C40]">{m.compare.netPerQtl}</p>
                  <p className="text-lg font-bold font-mono-tabular text-[#18291E]">
                    {formatInr(netCalc.perQtl, locale)}
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-[#607064]">{m.compare.assumptionsNote}</p>
            </div>
          </div>
        )}

        {/* TAB 4: FARMER SELLING INTELLIGENCE */}
        {activeTab === 'selling' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#DCE2D7] bg-white p-5 space-y-1">
              <h2 className="text-lg font-bold text-[#18291E]">{m.selling.title}</h2>
              <p className="text-sm text-[#4E5D52]">{m.selling.subtitle}</p>
              <p className="text-xs text-[#607064] pt-1">{m.selling.indicatorNote}</p>
            </div>

            <div className="space-y-3">
              {sellingProfiles.map((prof) => {
                const badge = signalBadge(prof.signal);
                const isOpen = expandedCrop === prof.commodity;
                return (
                  <div
                    key={prof.commodity}
                    className="rounded-2xl border border-[#DCE2D7] bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedCrop(isOpen ? null : prof.commodity)}
                      className="w-full px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-[#FAF9F5] cursor-pointer"
                    >
                      <div className="space-y-0.5">
                        <h3 className="text-base font-bold text-[#18291E]">{prof.commodity}</h3>
                        <p className="text-xs text-[#4E5D52]">{prof.typicalSeason[language]}</p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full border text-xs font-semibold whitespace-nowrap ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 pt-2 border-t border-[#ECEFE8] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                        <div className="rounded-xl bg-[#FAF9F5] border border-[#ECEFE8] p-3.5 space-y-1">
                          <p className="font-bold text-[#166534]">{m.selling.peakPeriod}</p>
                          <p className="text-[#3B4C40] leading-relaxed">{prof.peakPeriod[language]}</p>
                        </div>
                        <div className="rounded-xl bg-[#FAF9F5] border border-[#ECEFE8] p-3.5 space-y-1">
                          <p className="font-bold text-[#92400E]">{m.selling.leanPeriod}</p>
                          <p className="text-[#3B4C40] leading-relaxed">{prof.leanPeriod[language]}</p>
                        </div>
                        <div className="rounded-xl bg-[#FAF9F5] border border-[#ECEFE8] p-3.5 space-y-1">
                          <p className="font-bold text-[#18291E]">{m.selling.storage}</p>
                          <p className="text-[#3B4C40] leading-relaxed">{prof.storageAdvice[language]}</p>
                        </div>
                        <div className="rounded-xl bg-[#FAF9F5] border border-[#ECEFE8] p-3.5 space-y-1">
                          <p className="font-bold text-[#18291E]">{m.selling.demandSupply}</p>
                          <p className="text-[#3B4C40] leading-relaxed">{prof.demandSupplyFactors[language]}</p>
                        </div>
                        <div className="rounded-xl bg-[#FAF9F5] border border-[#ECEFE8] p-3.5 space-y-1">
                          <p className="font-bold text-[#18291E]">{m.selling.nearbyMarkets}</p>
                          <p className="text-[#3B4C40] leading-relaxed">{prof.marketChannels[language]}</p>
                        </div>
                        <div className="rounded-xl bg-[#FAF9F5] border border-[#ECEFE8] p-3.5 space-y-1">
                          <p className="font-bold text-[#18291E]">{m.selling.transportEst}</p>
                          <p className="text-[#3B4C40] leading-relaxed">{prof.transportNote[language]}</p>
                        </div>
                        <div className="md:col-span-2 rounded-xl bg-[#F4F6F1] border border-[#DCE2D7] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <p className="font-bold text-[#18291E]">{m.selling.whyIndicator}</p>
                            <p className="text-xs text-[#3B4C40]">{prof.signalBasis[language]}</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {onOpenResearch && (
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenResearch({
                                    topic: 'Market & Buyers',
                                    subject: `${prof.commodity} Market & Selling Strategy`,
                                    question: `Provide a detailed seasonal selling and market-channel analysis for ${prof.commodity} in ${districtFilter || defaultDistrict || 'Nagpur'}, ${stateFilter || defaultState || 'Maharashtra'}, including storage losses, grading norms, and mandi vs processor trade-offs.`,
                                  })
                                }
                                className="min-h-[38px] px-3.5 rounded-xl border border-[#CED6C8] bg-white text-[#18291E] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#ECEFE8]"
                              >
                                <span>{s.common.exploreInDetail}</span>
                              </button>
                            )}
                            {onNavigateBuyers && (
                              <button
                                type="button"
                                onClick={onNavigateBuyers}
                                className="min-h-[38px] px-4 rounded-xl bg-[#166534] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#14532D]"
                              >
                                <span>{m.selling.findBuyersBtn}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Official Reference Links */}
        <div className="rounded-2xl border border-[#DCE2D7] bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[#3B4C40]">{m.officialLinksTitle}</p>
          <div className="flex flex-wrap items-center gap-3">
            {OFFICIAL_PORTALS.map((portal) => (
              <a
                key={portal.url}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#166534] hover:underline inline-flex items-center gap-1"
              >
                <span>{portal.name}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
