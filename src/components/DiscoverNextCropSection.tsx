import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  CheckSquare,
  Compass,
  Loader2,
  Search,
  Sprout,
  Square,
} from 'lucide-react';
import turmericIntercropImg from '../assets/images/crop_turmeric_intercrop_1797398213378.jpg';
import { INDIA_STATES_AND_UTS } from '../data/indiaLocations';
import { getLocaleTag, getUiStrings, TRANSLATIONS } from '../i18n';
import type { CropDiscoveryResult, CropOpportunity, SupportedLanguage } from '../types/farmsetu';

interface DiscoverNextCropSectionProps {
  language: SupportedLanguage;
  defaultState?: string;
  defaultDistrict?: string;
  onOpenResearch?: (prefill: { topic: string; subject: string; question?: string }) => void;
}

type SortKey = 'suitability' | 'netProfit' | 'investment';

export const DiscoverNextCropSection: React.FC<DiscoverNextCropSectionProps> = ({
  language,
  defaultState = 'Maharashtra',
  defaultDistrict = 'Satara',
  onOpenResearch,
}) => {
  const t = TRANSLATIONS[language];
  const s = getUiStrings(language);
  const c = s.cropAdvisor;
  const locale = getLocaleTag(language);

  const [stateName, setStateName] = useState(defaultState);
  const [district, setDistrict] = useState(defaultDistrict);
  const [soilType, setSoilType] = useState('Medium Black / Well-drained Loam');
  const [waterAvailability, setWaterAvailability] = useState<
    'rainfed' | 'limited_irrigation' | 'assured_irrigation' | 'drip_available'
  >('limited_irrigation');
  const [landSizeAcres, setLandSizeAcres] = useState('2');
  const [budgetLevel, setBudgetLevel] = useState<'low' | 'moderate' | 'flexible'>('low');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CropDiscoveryResult | null>(null);

  const [sortBy, setSortBy] = useState<SortKey>('suitability');
  const [waterFilter, setWaterFilter] = useState<'all' | 'Low' | 'Moderate' | 'High'>('all');
  const [compareNames, setCompareNames] = useState<string[]>([]);

  const activeStateObj =
    INDIA_STATES_AND_UTS.find((st) => st.name === stateName) || INDIA_STATES_AND_UTS[0];

  const runDiscovery = async (demoMode: boolean) => {
    setErrorMsg(null);
    setLoading(true);
    setCompareNames([]);
    try {
      const resp = await fetch('/api/discover-crops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          district: district.trim() || defaultDistrict,
          state: stateName.trim() || defaultState,
          soilType,
          waterAvailability,
          landSizeAcres,
          budgetLevel,
          language,
          demoMode,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.error || c.errFailed);
      const res = data as CropDiscoveryResult;
      setResult(res);
      if (res.opportunities.length >= 2) {
        setCompareNames([res.opportunities[0].name, res.opportunities[1].name]);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : c.errFailed);
    } finally {
      setLoading(false);
    }
  };

  const toggleCompare = (name: string) => {
    setCompareNames((prev) => {
      if (prev.includes(name)) return prev.filter((n) => n !== name);
      if (prev.length >= 4) return [...prev.slice(1), name];
      return [...prev, name];
    });
  };

  const filteredSorted = useMemo(() => {
    if (!result) return [];
    const list = result.opportunities.filter(
      (opp) => waterFilter === 'all' || opp.waterLevelTag === waterFilter
    );
    return [...list].sort((a, b) => {
      if (sortBy === 'netProfit') {
        return (b.expectedNetProfitPerAcreInr || 0) - (a.expectedNetProfitPerAcreInr || 0);
      }
      if (sortBy === 'investment') {
        return (a.investmentPerAcreInr || 0) - (b.investmentPerAcreInr || 0);
      }
      return (b.suitabilityScore || 0) - (a.suitabilityScore || 0);
    });
  }, [result, sortBy, waterFilter]);

  const comparedCrops: CropOpportunity[] = useMemo(() => {
    if (!result) return [];
    return result.opportunities.filter((o) => compareNames.includes(o.name));
  }, [result, compareNames]);

  return (
    <section id="discover" className="space-y-5 sm:space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 space-y-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#166534]">{c.eyebrow}</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
              {t.discoverSectionTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#4E5D52] leading-relaxed">{c.subtitle}</p>
          </div>

          <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                  {t.stateLabel}
                </label>
                <select
                  value={stateName}
                  onChange={(e) => {
                    setStateName(e.target.value);
                    const found = INDIA_STATES_AND_UTS.find((st) => st.name === e.target.value);
                    if (found?.districts[0]) setDistrict(found.districts[0]);
                  }}
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                >
                  {INDIA_STATES_AND_UTS.map((st) => (
                    <option key={st.name} value={st.name}>
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                  {t.districtLabel}
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                >
                  {activeStateObj.districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                  {c.soilType}
                </label>
                <input
                  type="text"
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                  {c.waterAvailability}
                </label>
                <select
                  value={waterAvailability}
                  onChange={(e) =>
                    setWaterAvailability(
                      e.target.value as
                        | 'rainfed'
                        | 'limited_irrigation'
                        | 'assured_irrigation'
                        | 'drip_available'
                    )
                  }
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                >
                  <option value="rainfed">{c.waterRainfed}</option>
                  <option value="limited_irrigation">{c.waterLimited}</option>
                  <option value="assured_irrigation">{c.waterAssured}</option>
                  <option value="drip_available">{c.waterDrip}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                  {c.landSize}
                </label>
                <input
                  type="text"
                  value={landSizeAcres}
                  onChange={(e) => setLandSizeAcres(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                  {c.investmentCapacity}
                </label>
                <select
                  value={budgetLevel}
                  onChange={(e) => setBudgetLevel(e.target.value as 'low' | 'moderate' | 'flexible')}
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                >
                  <option value="low">{c.budgetLow}</option>
                  <option value="moderate">{c.budgetModerate}</option>
                  <option value="flexible">{c.budgetFlexible}</option>
                </select>
              </div>
            </div>

            {errorMsg && <p className="text-sm text-[#B91C1C]">{errorMsg}</p>}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => runDiscovery(false)}
                className="min-h-[44px] px-5 rounded-xl bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Compass className="w-4 h-4" />}
                <span>{t.discoverBtn}</span>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => runDiscovery(true)}
                className="min-h-[44px] px-5 rounded-xl border border-[#CED6C8] bg-white text-sm font-medium text-[#3B4C40] hover:bg-[#F2F4EF] cursor-pointer"
              >
                {c.sampleBtn}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="h-full min-h-[180px] rounded-2xl overflow-hidden border border-[#DCE2D7] bg-[#E8EDE2] relative">
            <img
              src={turmericIntercropImg}
              alt="Turmeric and agroforestry intercropping on an Indian farm"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex items-end p-5">
              <p className="text-xs text-white leading-snug">{c.imageCaption}</p>
            </div>
          </div>
        </div>
      </div>

      {result && (
        <div className="space-y-5">
          <div className="rounded-xl bg-[#F4F6F1] border border-[#DCE2D7] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-2.5 max-w-3xl">
              <Sprout className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#166534]">
                  {result.opportunities.length} {c.recommendationsSuffix} · {result.modelUsed} ·{' '}
                  {result.analysisMode === 'demo_sample' ? c.illustrativeSample : c.liveAiMatch}
                </p>
                <p className="text-xs text-[#18291E]">{result.regionalContext}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#4E5D52] inline-flex items-center gap-1">
                <ArrowUpDown className="w-3.5 h-3.5" /> {c.sortLabel}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="min-h-[34px] px-2.5 rounded-lg border border-[#CED6C8] bg-white text-xs"
              >
                <option value="suitability">{c.sortSuitability}</option>
                <option value="netProfit">{c.sortNetProfit}</option>
                <option value="investment">{c.sortInvestment}</option>
              </select>
              <select
                value={waterFilter}
                onChange={(e) =>
                  setWaterFilter(e.target.value as 'all' | 'Low' | 'Moderate' | 'High')
                }
                className="min-h-[34px] px-2.5 rounded-lg border border-[#CED6C8] bg-white text-xs"
              >
                <option value="all">{c.waterAll}</option>
                <option value="Low">{c.waterLow}</option>
                <option value="Moderate">{c.waterMod}</option>
                <option value="High">{c.waterHigh}</option>
              </select>
            </div>
          </div>

          {comparedCrops.length >= 2 && (
            <section className="rounded-2xl border border-[#DCE2D7] bg-white overflow-hidden">
              <div className="px-4 sm:px-5 py-3 border-b border-[#E3E6DE] bg-[#FAF9F5] flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#18291E]">
                  {c.compareTitle} ({comparedCrops.length} {c.selectedSuffix})
                </h3>
                <button
                  type="button"
                  onClick={() => setCompareNames([])}
                  className="text-xs text-[#4E5D52] hover:text-[#18291E] cursor-pointer"
                >
                  {c.clearSelection}
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse min-w-[600px]">
                  <thead className="bg-[#F4F6F1] text-[#3B4C40]">
                    <tr>
                      <th className="py-2.5 px-4 font-semibold border-b border-[#E3E6DE] w-40">
                        {c.factorCol}
                      </th>
                      {comparedCrops.map((crop) => (
                        <th
                          key={crop.name}
                          className="py-2.5 px-4 font-bold text-[#18291E] border-b border-[#E3E6DE]"
                        >
                          {crop.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEFE8]">
                    <tr>
                      <td className="py-2.5 px-4 font-medium text-[#4E5D52]">{c.suitabilityRow}</td>
                      {comparedCrops.map((crop) => (
                        <td
                          key={crop.name}
                          className="py-2.5 px-4 font-mono-tabular font-bold text-[#166534]"
                        >
                          {crop.suitabilityScore ?? '--'}/100
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-medium text-[#4E5D52]">{c.durationRow}</td>
                      {comparedCrops.map((crop) => (
                        <td key={crop.name} className="py-2.5 px-4 text-[#18291E]">
                          {crop.cropDuration}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-medium text-[#4E5D52]">{c.waterLevelRow}</td>
                      {comparedCrops.map((crop) => (
                        <td key={crop.name} className="py-2.5 px-4 text-[#18291E]">
                          {crop.waterLevelTag === 'Low'
                            ? c.waterLow
                            : crop.waterLevelTag === 'High'
                            ? c.waterHigh
                            : c.waterMod}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-medium text-[#4E5D52]">{c.investmentRow}</td>
                      {comparedCrops.map((crop) => (
                        <td key={crop.name} className="py-2.5 px-4 font-mono-tabular text-[#18291E]">
                          ₹{(crop.investmentPerAcreInr || 0).toLocaleString(locale)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-medium text-[#4E5D52]">{c.revenueRow}</td>
                      {comparedCrops.map((crop) => (
                        <td key={crop.name} className="py-2.5 px-4 font-mono-tabular text-[#18291E]">
                          ₹{(crop.grossRevenuePerAcreInr || 0).toLocaleString(locale)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-medium text-[#4E5D52]">{c.netProfitRow}</td>
                      {comparedCrops.map((crop) => (
                        <td
                          key={crop.name}
                          className="py-2.5 px-4 font-mono-tabular font-bold text-[#166534]"
                        >
                          ₹{(crop.expectedNetProfitPerAcreInr || 0).toLocaleString(locale)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-medium text-[#4E5D52]">{c.riskRow}</td>
                      {comparedCrops.map((crop) => (
                        <td
                          key={crop.name}
                          className={`py-2.5 px-4 font-semibold ${
                            crop.riskLevel === 'High'
                              ? 'text-[#B91C1C]'
                              : crop.riskLevel === 'Moderate'
                              ? 'text-[#B45309]'
                              : 'text-[#166534]'
                          }`}
                        >
                          {crop.riskLevel}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="px-4 py-2 text-[11px] text-[#607064] border-t border-[#ECEFE8]">
                {c.compareFootnote}
              </p>
            </section>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {filteredSorted.map((opp) => {
              const isSelected = compareNames.includes(opp.name);
              return (
                <article
                  key={opp.name}
                  className={`bg-white border rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                    isSelected ? 'border-[#166534]' : 'border-[#DCE2D7]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <p className="text-xs text-[#166534] font-semibold">
                          {opp.category} · {opp.cropDuration} ·{' '}
                          {opp.waterLevelTag === 'Low'
                            ? c.waterLow
                            : opp.waterLevelTag === 'High'
                            ? c.waterHigh
                            : c.waterMod}
                        </p>
                        <h3 className="text-base sm:text-lg font-bold text-[#18291E] break-words">
                          {opp.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleCompare(opp.name)}
                        className="shrink-0 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#3B4C40] hover:text-[#166534] cursor-pointer"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-[#166534]" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                        <span>{c.compareBtn}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 py-3 border-y border-[#ECEFE8] text-xs">
                      <div>
                        <p className="text-[#607064] text-[11px]">{c.matchLabel}</p>
                        <p className="font-mono-tabular font-bold text-[#166534]">
                          {opp.suitabilityScore ?? '--'}/100
                        </p>
                      </div>
                      <div>
                        <p className="text-[#607064] text-[11px]">{c.investmentLabel}</p>
                        <p className="font-mono-tabular font-semibold text-[#18291E]">
                          ₹{(opp.investmentPerAcreInr || 0).toLocaleString(locale)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#607064] text-[11px]">{c.estRevenueLabel}</p>
                        <p className="font-mono-tabular font-semibold text-[#18291E]">
                          ₹{(opp.grossRevenuePerAcreInr || 0).toLocaleString(locale)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#607064] text-[11px]">{c.estNetLabel}</p>
                        <p className="font-mono-tabular font-bold text-[#166534]">
                          ₹{(opp.expectedNetProfitPerAcreInr || 0).toLocaleString(locale)}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-[#3B4C40] leading-relaxed">
                      <p>
                        <strong className="text-[#18291E]">{c.yieldPriceLabel}</strong>{' '}
                        {opp.expectedYield || opp.estimatedCultivationCostInr} ·{' '}
                        {opp.expectedPriceRangeInr || c.variableByMandi}
                      </p>
                      <p>
                        <strong className="text-[#18291E]">{c.soilClimateLabel}</strong>{' '}
                        {opp.soilSuitability} · {opp.climateCompatibility || opp.waterRequirement}
                      </p>
                      <p>
                        <strong className="text-[#18291E]">{c.seedsInputsLabel}</strong>{' '}
                        {opp.seedAndInputNeeds || opp.agronomicNotes}
                      </p>
                      <p>
                        <strong className="text-[#18291E]">{c.harvestStorageLabel}</strong>{' '}
                        {opp.harvestingAndStorage || opp.processingOpportunities}
                      </p>
                      <p>
                        <strong className="text-[#18291E]">{c.buyersLabel}</strong>{' '}
                        {opp.potentialBuyers}
                      </p>
                      <p>
                        <strong className="text-[#18291E]">{c.valueAdditionLabel}</strong>{' '}
                        {opp.processingOpportunities}
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#FDF8EF] border border-[#EFE2C6] p-2.5 text-[11px] text-[#78350F] flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-[#B45309] shrink-0 mt-0.5" />
                      <span>
                        <strong>
                          {c.riskLabel} ({opp.riskLevel || 'Moderate'}):
                        </strong>{' '}
                        {opp.marketRisks} {opp.assumptionsNote}
                      </span>
                    </div>
                  </div>

                  {onOpenResearch && (
                    <div className="pt-2 border-t border-[#ECEFE8] flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenResearch({
                            topic: 'Crop Planning',
                            subject: opp.name,
                            question: `Prepare a detailed cultivation, cost, risk, and marketing feasibility report for ${opp.name} in ${district}, ${stateName} (${soilType}, ${waterAvailability}).`,
                          })
                        }
                        className="text-xs font-semibold text-[#166534] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>{s.common.exploreInDetail}</span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <p className="text-xs text-[#4E5D52] leading-relaxed">{result.riskDisclaimer}</p>
        </div>
      )}
    </section>
  );
};
