import React, { useState } from 'react';
import { AlertTriangle, Compass, Loader2, Sprout } from 'lucide-react';
import turmericIntercropImg from '../assets/images/crop_turmeric_intercrop_1797398213378.jpg';
import { INDIA_STATES_AND_UTS } from '../data/indiaLocations';
import { TRANSLATIONS } from '../i18n/translations';
import type { CropDiscoveryResult, SupportedLanguage } from '../types/farmsetu';

interface DiscoverNextCropSectionProps {
  language: SupportedLanguage;
}

export const DiscoverNextCropSection: React.FC<DiscoverNextCropSectionProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const [stateName, setStateName] = useState('Maharashtra');
  const [district, setDistrict] = useState('Satara');
  const [soilType, setSoilType] = useState('Medium Black / Well-drained Loam');
  const [waterAvailability, setWaterAvailability] = useState<
    'rainfed' | 'limited_irrigation' | 'assured_irrigation' | 'drip_available'
  >('limited_irrigation');
  const [landSizeAcres, setLandSizeAcres] = useState('2');
  const [budgetLevel, setBudgetLevel] = useState<'low' | 'moderate' | 'flexible'>('low');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CropDiscoveryResult | null>(null);

  const activeStateObj = INDIA_STATES_AND_UTS.find((s) => s.name === stateName) || INDIA_STATES_AND_UTS[0];

  const runDiscovery = async (demoMode: boolean) => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const resp = await fetch('/api/discover-crops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          district: district.trim() || 'Satara',
          state: stateName.trim() || 'Maharashtra',
          soilType,
          waterAvailability,
          landSizeAcres,
          budgetLevel,
          language,
          demoMode,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.error || 'Could not discover crops.');
      setResult(data as CropDiscoveryResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to discover crop opportunities.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="discover" className="py-12 sm:py-16 border-t border-[#E3E6DE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#166534]">08. Crop &amp; Market Opportunities</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
                {t.discoverSectionTitle}
              </h2>
              <p className="text-base text-[#4E5D52] leading-relaxed">{t.discoverSectionSub}</p>
            </div>

            <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{t.stateLabel}</label>
                  <select
                    value={stateName}
                    onChange={(e) => {
                      setStateName(e.target.value);
                      const found = INDIA_STATES_AND_UTS.find((s) => s.name === e.target.value);
                      if (found?.districts[0]) setDistrict(found.districts[0]);
                    }}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                  >
                    {INDIA_STATES_AND_UTS.map((s) => (
                      <option key={s.name} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{t.districtLabel}</label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                  >
                    {activeStateObj.districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">Soil Type</label>
                  <input
                    type="text"
                    value={soilType}
                    onChange={(e) => setSoilType(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">Water Availability</label>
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
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                  >
                    <option value="rainfed">Rainfed only</option>
                    <option value="limited_irrigation">Limited seasonal well/borewell</option>
                    <option value="assured_irrigation">Assured canal / borewell</option>
                    <option value="drip_available">Drip irrigation installed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">Land Size (Acres)</label>
                  <input
                    type="text"
                    value={landSizeAcres}
                    onChange={(e) => setLandSizeAcres(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">Investment Capacity</label>
                  <select
                    value={budgetLevel}
                    onChange={(e) => setBudgetLevel(e.target.value as 'low' | 'moderate' | 'flexible')}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                  >
                    <option value="low">Low input (under INR 15,000/acre)</option>
                    <option value="moderate">Moderate input</option>
                    <option value="flexible">Flexible / FPO-supported</option>
                  </select>
                </div>
              </div>

              {errorMsg && <p className="text-sm text-[#B91C1C]">{errorMsg}</p>}

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => runDiscovery(false)}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Compass className="w-4 h-4" />}
                  <span>{t.discoverBtn}</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => runDiscovery(true)}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#CED6C8] bg-white text-sm font-medium text-[#3B4C40] hover:bg-[#F2F4EF] transition-colors cursor-pointer"
                >
                  {t.sampleMatrixBtn}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-[#DCE2D7] bg-[#E8EDE2] relative">
              <img
                src={turmericIntercropImg}
                alt="Turmeric and agroforestry intercropping on an Indian farm"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex items-end p-5">
                <p className="text-sm text-white leading-snug">
                  Intercropping, medicinal herbs, and value-added spices reduce single-crop income risk for smallholders.
                </p>
              </div>
            </div>
          </div>
        </div>

        {result && (
          <div className="space-y-6">
            <div className="rounded-xl bg-[#F2F4EF] border border-[#DCE2D7] p-4 flex items-start gap-3">
              <Sprout className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#166534]">
                  {result.modelUsed} · {result.analysisMode === 'demo_sample' ? 'Sample Reference' : 'Live AI Regional Match'}
                </p>
                <p className="text-sm text-[#18291E]">{result.regionalContext}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {result.opportunities.map((opp, idx) => (
                <article key={idx} className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs text-[#166534] font-semibold">
                      {opp.category} · Duration: {opp.cropDuration}
                    </p>
                    <h3 className="text-lg font-bold text-[#18291E]">{opp.name}</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-3 py-3 border-y border-[#ECEFE8] text-xs">
                    <div>
                      <p className="text-[#4E5D52]">Est. Cultivation Cost</p>
                      <p className="font-mono-tabular font-semibold text-[#18291E] mt-0.5">
                        {opp.estimatedCultivationCostInr}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#4E5D52]">Water Requirement</p>
                      <p className="font-medium text-[#18291E] mt-0.5">{opp.waterRequirement}</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-[#3B4C40]">
                    <p>
                      <strong className="text-[#18291E]">Soil Match:</strong> {opp.soilSuitability}
                    </p>
                    <p>
                      <strong className="text-[#18291E]">Potential Buyers:</strong> {opp.potentialBuyers}
                    </p>
                    <p>
                      <strong className="text-[#18291E]">Processing & Value Addition:</strong>{' '}
                      {opp.processingOpportunities}
                    </p>
                    <p>
                      <strong className="text-[#18291E]">Agronomy Note:</strong> {opp.agronomicNotes}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#FDF8EF] border border-[#EFE2C6] p-3 text-xs text-[#78350F] flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                    <span>
                      <strong>Market & Crop Risks:</strong> {opp.marketRisks}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            <p className="text-xs text-[#4E5D52] leading-relaxed">{result.riskDisclaimer}</p>
          </div>
        )}
      </div>
    </section>
  );
};
