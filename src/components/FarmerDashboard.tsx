import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calculator,
  CloudRain,
  Compass,
  Droplets,
  FlaskConical,
  MessageSquareText,
  RefreshCw,
  Search,
  Stethoscope,
  Thermometer,
  TrendingUp,
  Wind,
} from 'lucide-react';
import heroFarmingImg from '../assets/images/hero_indian_farming_1797398212368.jpg';
import { INDIA_STATES_AND_UTS } from '../data/indiaLocations';
import { KNOWLEDGE_HUB_CATEGORIES } from '../data/knowledgeHubArticles';
import {
  dedupedFetchJson,
  readPublicCache,
  writePublicCache,
} from '../hooks/useConnectivitySync';
import { getLocaleTag, getUiStrings } from '../i18n';
import type {
  AppViewId,
  MarketSyncStatus,
  MoreToolId,
  ResearchRequestDoc,
  SupportedLanguage,
  WeatherSnapshot,
} from '../types/farmsetu';

interface FarmerDashboardProps {
  language: SupportedLanguage;
  selectedState: string;
  selectedDistrict: string;
  onLocationChange: (state: string, district: string) => void;
  onNavigateView: (view: AppViewId, tool?: MoreToolId) => void;
  onOpenResearch: (prefill: { topic: string; subject: string; question?: string }) => void;
  recentResearch: ResearchRequestDoc[];
  isOnline: boolean;
  reconnectTick: number;
  onMarkSynced: (iso?: string) => void;
  geminiConfigured: boolean | null;
}

export const FarmerDashboard: React.FC<FarmerDashboardProps> = ({
  language,
  selectedState,
  selectedDistrict,
  onLocationChange,
  onNavigateView,
  onOpenResearch,
  recentResearch,
  isOnline,
  reconnectTick,
  onMarkSynced,
  geminiConfigured,
}) => {
  const s = getUiStrings(language);
  const locale = getLocaleTag(language);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [marketStatus, setMarketStatus] = useState<MarketSyncStatus | null>(null);
  const [lookupRef, setLookupRef] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<ResearchRequestDoc | null>(null);

  const activeStateObj =
    INDIA_STATES_AND_UTS.find((st) => st.name === selectedState) || INDIA_STATES_AND_UTS[0];

  const loadDashboardData = async (forceFresh = false) => {
    const wKey = `weather_${selectedState}_${selectedDistrict}`;
    if (!forceFresh) {
      const cachedW = readPublicCache<WeatherSnapshot>(wKey, 15 * 60 * 1000);
      if (cachedW) setWeather(cachedW.data);
    }

    if (!isOnline) return;

    setWeatherLoading(true);
    try {
      const [wData, mData] = await Promise.all([
        dedupedFetchJson<WeatherSnapshot>(
          `/api/weather?district=${encodeURIComponent(selectedDistrict)}&state=${encodeURIComponent(selectedState)}`
        ),
        dedupedFetchJson<MarketSyncStatus>('/api/market/status'),
      ]);
      setWeather(wData);
      setMarketStatus(mData);
      writePublicCache(wKey, wData);
      writePublicCache('market_status', mData);
      onMarkSynced(wData.updatedAt);
    } catch {
      const fallbackM = readPublicCache<MarketSyncStatus>('market_status');
      if (fallbackM) setMarketStatus(fallbackM.data);
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData(reconnectTick > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedState, selectedDistrict, reconnectTick, isOnline]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);
    const code = lookupRef.trim().toUpperCase();
    if (!code) return;
    const localHit = recentResearch.find((r) => r.referenceCode.toUpperCase() === code);
    if (localHit) {
      setLookupResult(localHit);
      return;
    }
    try {
      const resp = await fetch(`/api/research-requests/${encodeURIComponent(code)}`);
      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.error || s.dashboard.researchNotFound);
      setLookupResult(data as ResearchRequestDoc);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : s.dashboard.researchNotFound);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Compact Hero / Workspace Banner */}
      <section className="rounded-2xl border border-[#DCE2D7] bg-white overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-4 sm:p-7 flex flex-col justify-between gap-4 sm:gap-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#166534]">{s.dashboard.eyebrow}</p>
              <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-[#18291E] leading-tight text-balance">
                {s.dashboard.headline}
              </h1>
              <p className="text-xs sm:text-sm text-[#4E5D52] leading-relaxed max-w-xl">
                {s.dashboard.subhead}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => onNavigateView('crop-advisor')}
                className="min-h-[42px] px-4 rounded-xl bg-[#166534] text-white text-xs sm:text-sm font-semibold hover:bg-[#14532D] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Compass className="w-4 h-4 shrink-0" />
                <span>{s.dashboard.ctaCropAdvisor}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateView('more', 'diagnose')}
                className="min-h-[42px] px-4 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-[#18291E] text-xs sm:text-sm font-medium hover:bg-[#EEF1EA] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Stethoscope className="w-4 h-4 text-[#166534] shrink-0" />
                <span>{s.dashboard.ctaPlantDoctor}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenResearch({
                    topic: 'Crop Planning',
                    subject: `${selectedDistrict} ${s.nav.cropAdvisor}`,
                    question: `Compare viable crop options, water needs, and realistic INR costs for a smallholder farm in ${selectedDistrict}, ${selectedState}.`,
                  })
                }
                className="min-h-[40px] px-3 rounded-xl text-[#166534] text-xs sm:text-sm font-semibold hover:underline inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span>{s.common.exploreInDetail}</span>
              </button>
            </div>

            {/* Persisted District/State Bar */}
            <div className="pt-3 border-t border-[#ECEFE8] grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#4E5D52] mb-1">
                  {s.dashboard.yourState}
                </label>
                <select
                  value={selectedState}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    const found = INDIA_STATES_AND_UTS.find((st) => st.name === nextState);
                    onLocationChange(nextState, found?.districts[0] || selectedDistrict);
                  }}
                  className="w-full min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-xs font-medium text-[#18291E]"
                >
                  {INDIA_STATES_AND_UTS.map((st) => (
                    <option key={st.name} value={st.name}>
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#4E5D52] mb-1">
                  {s.dashboard.yourDistrict}
                </label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => onLocationChange(selectedState, e.target.value)}
                  className="w-full min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-xs font-medium text-[#18291E]"
                >
                  {activeStateObj.districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[160px] lg:min-h-full bg-[#E8EDE2]">
            <img
              src={heroFarmingImg}
              alt="Indian farmers inspecting healthy crop rows"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex items-end p-4 sm:p-5">
              <p className="text-xs text-white/95 leading-snug">{s.dashboard.heroCaption}</p>
            </div>
          </div>
        </div>
      </section>

      {geminiConfigured === false && (
        <div className="rounded-xl bg-[#FEF3C7] border border-[#FCD34D] p-3.5 text-xs text-[#92400E] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{s.dashboard.geminiMissingBanner}</span>
        </div>
      )}

      {/* Weather & Market Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Local Weather & Alerts */}
        <section className="lg:col-span-7 rounded-2xl border border-[#DCE2D7] bg-white p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#18291E]">{s.dashboard.weatherTitle}</h2>
              <p className="text-xs text-[#4E5D52]">
                {selectedDistrict}, {selectedState}
                {weather?.agroZone ? ` · ${weather.agroZone}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => loadDashboardData(true)}
                className="min-h-[32px] px-2.5 rounded-lg border border-[#DCE2D7] text-[11px] font-medium text-[#3B4C40] hover:bg-[#F2F4EF] inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${weatherLoading ? 'animate-spin' : ''}`} />
                <span>{s.common.refresh}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateView('more', 'weather')}
                className="text-xs font-semibold text-[#166534] hover:underline cursor-pointer"
              >
                {s.dashboard.mapLink}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pt-1">
            <div className="border border-[#ECEFE8] rounded-xl p-3 bg-[#FAF9F5]">
              <p className="text-[11px] text-[#4E5D52] flex items-center gap-1">
                <Thermometer className="w-3 h-3 text-[#166534] shrink-0" /> {s.dashboard.temp}
              </p>
              <p className="text-base sm:text-lg font-bold font-mono-tabular text-[#18291E] mt-0.5">
                {weather?.currentTempC !== null && weather?.currentTempC !== undefined
                  ? `${weather.currentTempC}°C`
                  : '--'}
              </p>
            </div>
            <div className="border border-[#ECEFE8] rounded-xl p-3 bg-[#FAF9F5]">
              <p className="text-[11px] text-[#4E5D52] flex items-center gap-1">
                <Droplets className="w-3 h-3 text-[#166534] shrink-0" /> {s.dashboard.humidity}
              </p>
              <p className="text-base sm:text-lg font-bold font-mono-tabular text-[#18291E] mt-0.5">
                {weather?.humidityPct !== null && weather?.humidityPct !== undefined
                  ? `${weather.humidityPct}%`
                  : '--'}
              </p>
            </div>
            <div className="border border-[#ECEFE8] rounded-xl p-3 bg-[#FAF9F5]">
              <p className="text-[11px] text-[#4E5D52] flex items-center gap-1">
                <CloudRain className="w-3 h-3 text-[#166534] shrink-0" /> {s.dashboard.rain3d}
              </p>
              <p className="text-base sm:text-lg font-bold font-mono-tabular text-[#18291E] mt-0.5">
                {weather?.rainNext3DaysMm !== null && weather?.rainNext3DaysMm !== undefined
                  ? `${weather.rainNext3DaysMm} mm`
                  : '--'}
              </p>
            </div>
            <div className="border border-[#ECEFE8] rounded-xl p-3 bg-[#FAF9F5]">
              <p className="text-[11px] text-[#4E5D52] flex items-center gap-1">
                <Wind className="w-3 h-3 text-[#166534] shrink-0" /> {s.dashboard.wind}
              </p>
              <p className="text-base sm:text-lg font-bold font-mono-tabular text-[#18291E] mt-0.5">
                {weather?.windKmh !== null && weather?.windKmh !== undefined
                  ? `${weather.windKmh} km/h`
                  : '--'}
              </p>
            </div>
          </div>

          {weather?.alerts && weather.alerts.length > 0 ? (
            <div className="space-y-2">
              {weather.alerts.slice(0, 2).map((alert) => (
                <div
                  key={alert.id}
                  className={`rounded-xl p-3 text-xs border ${
                    alert.severity === 'warning'
                      ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#78350F]'
                      : 'bg-[#F4F6F1] border-[#DCE2D7] text-[#3B4C40]'
                  }`}
                >
                  <p className="font-bold">{alert.title}</p>
                  <p className="mt-0.5">{alert.actionHint}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#4E5D52] bg-[#FAF9F5] border border-[#ECEFE8] rounded-xl p-3">
              {weather?.irrigationAdvisory || s.dashboard.noWeatherAlerts}
            </p>
          )}

          <p className="text-[11px] text-[#607064]">
            {s.dashboard.sourceLabel}: {weather?.source || 'Open-Meteo'} ·{' '}
            {weather?.updatedAt
              ? `${s.dashboard.updatedLabel} ${new Date(weather.updatedAt).toLocaleTimeString(locale, {
                  hour: '2-digit',
                  minute: '2-digit',
                })}`
              : s.common.loading}
          </p>
        </section>

        {/* Market Outlook Card (no alarming API error banner) */}
        <section className="lg:col-span-5 rounded-2xl border border-[#DCE2D7] bg-white p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#18291E] flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#166534] shrink-0" />
                <span>{s.dashboard.marketTitle}</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigateView('market')}
                className="text-xs font-semibold text-[#166534] hover:underline shrink-0 cursor-pointer"
              >
                {s.common.openModule}
              </button>
            </div>

            <div className="rounded-xl border border-[#ECEFE8] bg-[#FAF9F5] p-3.5 space-y-1.5 text-xs">
              <p className="font-semibold text-[#18291E]">{s.dashboard.marketSummaryTitle}</p>
              <p className="text-[#4E5D52] leading-relaxed">{s.dashboard.marketSummaryDesc}</p>
              <p className="font-mono-tabular text-[11px] text-[#607064]">
                {s.dashboard.marketRecordsStored}: {marketStatus?.recordCount ?? 0}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigateView('market')}
              className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#166534] text-white text-xs font-semibold hover:bg-[#14532D] cursor-pointer"
            >
              {s.dashboard.marketPrimaryBtn}
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('more', 'buyers')}
              className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-white text-[#18291E] text-xs font-semibold hover:bg-[#F2F4EF] cursor-pointer"
            >
              {s.dashboard.buyerDirBtn}
            </button>
          </div>
        </section>
      </div>

      {/* Essential Farm Tools Shortcuts */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-[#18291E]">{s.dashboard.quickTools}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              title: s.dashboard.shortcuts.diagnoseTitle,
              desc: s.dashboard.shortcuts.diagnoseDesc,
              icon: Stethoscope,
              action: () => onNavigateView('more', 'diagnose'),
            },
            {
              title: s.dashboard.shortcuts.askTitle,
              desc: s.dashboard.shortcuts.askDesc,
              icon: MessageSquareText,
              action: () => onNavigateView('more', 'ask-ai'),
            },
            {
              title: s.dashboard.shortcuts.soilTitle,
              desc: s.dashboard.shortcuts.soilDesc,
              icon: FlaskConical,
              action: () => onNavigateView('more', 'soil-water'),
            },
            {
              title: s.dashboard.shortcuts.profitTitle,
              desc: s.dashboard.shortcuts.profitDesc,
              icon: Calculator,
              action: () => onNavigateView('more', 'profit-calc'),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={item.action}
                className="text-left rounded-2xl border border-[#DCE2D7] bg-white p-4 hover:border-[#166534] transition-colors space-y-1.5 cursor-pointer"
              >
                <Icon className="w-5 h-5 text-[#166534]" />
                <p className="text-sm font-bold text-[#18291E]">{item.title}</p>
                <p className="text-xs text-[#4E5D52] leading-relaxed">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Split: Knowledge Hub Highlights + Research Request Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        <section className="lg:col-span-7 rounded-2xl border border-[#DCE2D7] bg-white p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#18291E] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#166534] shrink-0" />
              <span>
                {s.dashboard.knowledgeTitle} {s.dashboard.knowledgeCountSuffix}
              </span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigateView('knowledge')}
              className="text-xs font-semibold text-[#166534] hover:underline shrink-0 cursor-pointer"
            >
              {s.common.browseAll}
            </button>
          </div>
          <div className="flex flex-wrap gap-x-2.5 gap-y-1.5 text-xs text-[#3B4C40]">
            {KNOWLEDGE_HUB_CATEGORIES.slice(0, 10).map((cat, idx) => (
              <button
                key={cat}
                type="button"
                onClick={() => onNavigateView('knowledge')}
                className="hover:text-[#166534] hover:underline cursor-pointer"
              >
                {s.knowledgeHub.categories[cat]}
                {idx < 9 ? ' ·' : ''}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[#607064]">{s.dashboard.knowledgeAttrib}</p>
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-[#DCE2D7] bg-white p-4 sm:p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#18291E]">{s.dashboard.researchTitle}</h2>
          <form onSubmit={handleLookup} className="flex gap-2">
            <input
              type="text"
              value={lookupRef}
              onChange={(e) => setLookupRef(e.target.value)}
              placeholder={s.dashboard.researchPlaceholder}
              className="flex-1 min-w-0 min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-xs font-mono-tabular"
            />
            <button
              type="submit"
              className="min-h-[38px] px-3.5 rounded-lg bg-[#166534] text-white text-xs font-semibold hover:bg-[#14532D] cursor-pointer shrink-0"
            >
              {s.common.find}
            </button>
          </form>
          {lookupError && <p className="text-xs text-[#B91C1C]">{lookupError}</p>}
          {lookupResult && (
            <div className="rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] p-2.5 text-xs space-y-0.5">
              <p className="font-mono-tabular font-bold text-[#166534]">
                {lookupResult.referenceCode} · {lookupResult.status}
              </p>
              <p className="text-[#18291E] font-medium">{lookupResult.subject}</p>
              {lookupResult.result && (
                <p className="text-[#3B4C40] line-clamp-2">
                  {lookupResult.result.executiveSummary}
                </p>
              )}
            </div>
          )}
          {recentResearch.length > 0 && !lookupResult && (
            <ul className="divide-y divide-[#ECEFE8] text-xs">
              {recentResearch.slice(0, 3).map((r) => (
                <li key={r.referenceCode} className="py-1.5 flex items-center justify-between gap-2">
                  <span className="truncate text-[#18291E]">{r.subject}</span>
                  <span className="font-mono-tabular text-[11px] text-[#4E5D52] shrink-0">
                    {r.referenceCode} · {r.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
