import React, { useState } from 'react';
import { Calculator, Droplets, IndianRupee, Layers, Ruler, Sprout } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { SupportedLanguage } from '../types/farmsetu';
import { FarmProfitCalculator } from './FarmProfitCalculator';

interface FarmingCalculatorsSectionProps {
  language: SupportedLanguage;
}

type CalcTab = 'profit' | 'population' | 'area' | 'irrigation' | 'compost';

const CALC_TEXT: Record<
  SupportedLanguage,
  {
    tabs: Record<CalcTab, string>;
    rowLabel: string;
    plantLabel: string;
    acresLabel: string;
    seedWeightLabel: string;
    popResultLabel: string;
    seedNeedLabel: string;
    popFormulaNote: string;
    areaInputLabel: string;
    areaUnitLabel: string;
    areaNote: string;
    waterDepthLabel: string;
    pumpFlowLabel: string;
    waterDailyNeed: string;
    pumpHoursLabel: string;
    compostRateLabel: string;
    compostTotalLabel: string;
    trolleyEstimate: string;
    safetyDisclaimer: string;
  }
> = {
  en: {
    tabs: {
      profit: 'Profit & Break-Even',
      population: 'Plant Population & Seed',
      area: 'Indian Land Converter',
      irrigation: 'Irrigation Runtime',
      compost: 'Compost / FYM Planner',
    },
    rowLabel: 'Row-to-Row Spacing (cm)',
    plantLabel: 'Plant-to-Plant Spacing (cm)',
    acresLabel: 'Plot Size (Acres)',
    seedWeightLabel: '1,000-Seed Weight (grams, optional)',
    popResultLabel: 'Estimated Plant Population',
    seedNeedLabel: 'Approximate Pure Seed Weight (+10% germination safety)',
    popFormulaNote: 'Formula: (Area in sq. m ÷ (Row_m × Plant_m)), where 1 Acre = 4,046.86 sq. m.',
    areaInputLabel: 'Land Value',
    areaUnitLabel: 'Input Unit',
    areaNote:
      'Note: Acre (4,046.86 m²), Hectare (10,000 m²), and Guntha (101.17 m², 40 Guntha = 1 Acre) are fixed metric equivalents. Bigha varies across states—shown at standard 2,500 m² (1.6 Bigha/Acre) for reference.',
    waterDepthLabel: 'Daily Crop Water Depth (mm/day, typical 3–6 mm)',
    pumpFlowLabel: 'Drip / Pump Output (Litres per hour)',
    waterDailyNeed: 'Daily Water Volume Needed',
    pumpHoursLabel: 'Estimated Daily Pump / Drip Runtime',
    compostRateLabel: 'Application Rate (Tonnes per Acre, typical 2–4 t)',
    compostTotalLabel: 'Total Decomposed Compost / FYM Needed',
    trolleyEstimate: 'Approx. Tractor Trolleys (~2.5 t each) / NADEP Tanks (~2.5 t each)',
    safetyDisclaimer:
      'Calculators cover spacing, area, water, and organic compost volume only. Always verify chemical fertilizer or pesticide rates with your District KVK and Soil Health Card.',
  },
  hi: {
    tabs: {
      profit: 'लाभ व लागत गणना',
      population: 'पौध संख्या व बीज दर',
      area: 'भारतीय भूमि इकाई',
      irrigation: 'सिंचाई समय गणना',
      compost: 'गोबर / कम्पोस्ट योजना',
    },
    rowLabel: 'कतार से कतार दूरी (सेमी)',
    plantLabel: 'पौधे से पौधे की दूरी (सेमी)',
    acresLabel: 'खेत का क्षेत्रफल (एकड़)',
    seedWeightLabel: '1,000 बीजों का वजन (ग्राम, वैकल्पिक)',
    popResultLabel: 'अनुमानित कुल पौधे',
    seedNeedLabel: 'अनुमानित बीज वजन (+10% अंकुरण सुरक्षा सहित)',
    popFormulaNote: 'सूत्र: कुल वर्ग मीटर ÷ (कतार मीटर × पौधा मीटर), जहां 1 एकड़ = 4,046.86 वर्ग मीटर।',
    areaInputLabel: 'भूमि का मान',
    areaUnitLabel: 'इकाई चुनें',
    areaNote:
      'नोट: 1 हेक्टेयर = 2.471 एकड़ और 1 एकड़ = 40 गुंठा निश्चित मानक हैं। बीघा राज्य के अनुसार बदलता है (यहां सामान्य संदर्भ 1 एकड़ ≈ 1.6 बीघा दिया गया है)।',
    waterDepthLabel: 'दैनिक फसल पानी आवश्यकता (मिमी/दिन, सामान्य 3–6 मिमी)',
    pumpFlowLabel: 'ड्रिप / पंप प्रवाह दर (लीटर प्रति घंटा)',
    waterDailyNeed: 'दैनिक पानी की कुल आवश्यकता',
    pumpHoursLabel: 'अनुमानित दैनिक सिंचाई समय',
    compostRateLabel: 'खाद मात्रा (टन प्रति एकड़, सामान्य 2–4 टन)',
    compostTotalLabel: 'कुल सड़ी गोबर / कम्पोस्ट खाद आवश्यकता',
    trolleyEstimate: 'अनुमानित ट्रैक्टर ट्रॉली (~2.5 टन प्रति ट्रॉली) / नाडेप टैंक',
    safetyDisclaimer:
      'ये कैलकुलेटर केवल दूरी, रकबा, पानी और जैविक खाद के लिए हैं। रासायनिक खाद या कीटनाशक की मात्रा के लिए हमेशा अपने KVK और मृदा स्वास्थ्य कार्ड की सलाह लें।',
  },
  mr: {
    tabs: {
      profit: 'नफा व खर्च गणित',
      population: 'झाडांची संख्या व बियाणे',
      area: 'जमीन मोजमाप रूपांतरण',
      irrigation: 'सिंचन वेळ गणित',
      compost: 'कंपोस्ट / शेणखत नियोजन',
    },
    rowLabel: 'दोन ओळींतील अंतर (सेमी)',
    plantLabel: 'दोन झाडांतील अंतर (सेमी)',
    acresLabel: 'शेताचे क्षेत्रफळ (एकर)',
    seedWeightLabel: '१,००० बियांचे वजन (ग्रॅम, ऐच्छिक)',
    popResultLabel: 'अंदाजे एकूण झाडे',
    seedNeedLabel: 'अंदाजे शुद्ध बियाणे वजन (+१०% उगवण संरक्षणासह)',
    popFormulaNote: 'सूत्र: एकूण चौ.मी. ÷ (ओळ मी. × झाड मी.), जेथे १ एकर = ४,०४६.८६ चौ.मी.',
    areaInputLabel: 'जमिनीचा आकडा',
    areaUnitLabel: 'एकक निवडा',
    areaNote:
      'टीप: १ हेक्टर = २.४७१ एकर व १ एकर = ४० गुंठे हे प्रमाणित एकक आहेत. बिघा राज्यानुसार बदलतो (येथे संदर्भ म्हणून १ एकर ≈ १.६ बिघा घेतले आहे).',
    waterDepthLabel: 'पिकाची दैनिक पाण्याची गरज (मिमी/दिवस, सामान्य ३–६ मिमी)',
    pumpFlowLabel: 'ठिबक / पंप प्रवाह (लिटर प्रति तास)',
    waterDailyNeed: 'दैनिक एकूण पाण्याची गरज',
    pumpHoursLabel: 'अंदाजे दैनिक पंप / ठिबक तास',
    compostRateLabel: 'खत दर (टन प्रति एकर, सामान्य २–४ टन)',
    compostTotalLabel: 'एकूण कुजलेले कंपोस्ट / शेणखत गरज',
    trolleyEstimate: 'अंदाजे ट्रॅक्टर ट्रॉली (~२.५ टन) / नाडेप टाक्या',
    safetyDisclaimer:
      'हे कॅल्क्युलेटर फक्त अंतर, क्षेत्रफळ, पाणी आणि सेंद्रिय खत नियोजनासाठी आहेत. रासायनिक खते किंवा कीटकनाशकांच्या अचूक प्रमाणासाठी नेहमी KVK तज्ज्ञांचा सल्ला घ्या.',
  },
};

export const FarmingCalculatorsSection: React.FC<FarmingCalculatorsSectionProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const c = CALC_TEXT[language];
  const [activeTab, setActiveTab] = useState<CalcTab>('profit');

  // 1. Population
  const [rowCm, setRowCm] = useState(90);
  const [plantCm, setPlantCm] = useState(30);
  const [popAcres, setPopAcres] = useState(1);
  const [thousandSeedG, setThousandSeedG] = useState(85);

  const areaSqM = Math.max(0, popAcres) * 4046.86;
  const spacingSqM = Math.max(0.01, (rowCm / 100) * (plantCm / 100));
  const totalPlants = Math.round(areaSqM / spacingSqM);
  const seedKg = ((totalPlants * Math.max(1, thousandSeedG)) / 1000 / 1000) * 1.1;

  // 2. Area converter
  const [landVal, setLandVal] = useState(2);
  const [landUnit, setLandUnit] = useState<'acre' | 'hectare' | 'guntha' | 'sqm'>('acre');
  const sqMeters =
    landUnit === 'acre'
      ? landVal * 4046.86
      : landUnit === 'hectare'
      ? landVal * 10000
      : landUnit === 'guntha'
      ? landVal * 101.1715
      : landVal;
  const inAcres = sqMeters / 4046.86;
  const inHectares = sqMeters / 10000;
  const inGuntha = inAcres * 40;
  const inStdBigha = sqMeters / 2500;

  // 3. Irrigation volume
  const [irrAcres, setIrrAcres] = useState(1);
  const [waterMmDay, setWaterMmDay] = useState(4.5);
  const [flowLph, setFlowLph] = useState(6000);
  const dailyLitres = Math.max(0, irrAcres) * 4046.86 * Math.max(0, waterMmDay);
  const runtimeHours = flowLph > 0 ? dailyLitres / flowLph : 0;

  // 4. Compost planner
  const [compostAcres, setCompostAcres] = useState(2);
  const [compostTonnesPerAcre, setCompostTonnesPerAcre] = useState(2.5);
  const totalCompostTonnes = Math.max(0, compostAcres) * Math.max(0, compostTonnesPerAcre);
  const totalTrolleys = totalCompostTonnes / 2.5;

  return (
    <section id="calculators" className="py-12 sm:py-16 border-t border-[#E3E6DE] bg-[#F4F6F1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold text-[#166534]">{t.calculatorsTitle}</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
            {t.calculatorsTitle}
          </h2>
          <p className="text-base text-[#4E5D52] leading-relaxed">{t.calculatorsSub}</p>
        </div>

        <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 sm:p-8 space-y-6">
          {/* Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'profit', icon: IndianRupee },
                { id: 'population', icon: Sprout },
                { id: 'area', icon: Ruler },
                { id: 'irrigation', icon: Droplets },
                { id: 'compost', icon: Layers },
              ] as const
            ).map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  activeTab === id
                    ? 'bg-[#166534] text-white'
                    : 'bg-[#FAF9F5] border border-[#DCE2D7] text-[#3B4C40] hover:bg-[#EEF1EA]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{c.tabs[id]}</span>
              </button>
            ))}
          </div>

          {activeTab === 'profit' && <FarmProfitCalculator language={language} />}

          {activeTab === 'population' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{c.rowLabel}</label>
                  <input
                    type="number"
                    min={5}
                    value={rowCm}
                    onChange={(e) => setRowCm(Number(e.target.value) || 0)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{c.plantLabel}</label>
                  <input
                    type="number"
                    min={5}
                    value={plantCm}
                    onChange={(e) => setPlantCm(Number(e.target.value) || 0)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{c.acresLabel}</label>
                  <input
                    type="number"
                    min={0.1}
                    step={0.25}
                    value={popAcres}
                    onChange={(e) => setPopAcres(Number(e.target.value) || 0)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{c.seedWeightLabel}</label>
                  <input
                    type="number"
                    min={1}
                    value={thousandSeedG}
                    onChange={(e) => setThousandSeedG(Number(e.target.value) || 0)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-[#F4F6F1] border border-[#DCE2D7] p-5 space-y-3">
                <div>
                  <p className="text-xs text-[#4E5D52]">{c.popResultLabel}</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#166534]">
                    {totalPlants.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="pt-2 border-t border-[#DCE2D7]">
                  <p className="text-xs text-[#4E5D52]">{c.seedNeedLabel}</p>
                  <p className="text-lg font-bold font-mono-tabular text-[#18291E]">
                    {seedKg.toFixed(2)} kg
                  </p>
                </div>
                <p className="text-[11px] text-[#4E5D52]">{c.popFormulaNote}</p>
              </div>
            </div>
          )}

          {activeTab === 'area' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{c.areaInputLabel}</label>
                  <input
                    type="number"
                    min={0}
                    step={0.1}
                    value={landVal}
                    onChange={(e) => setLandVal(Number(e.target.value) || 0)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{c.areaUnitLabel}</label>
                  <select
                    value={landUnit}
                    onChange={(e) => setLandUnit(e.target.value as typeof landUnit)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                  >
                    <option value="acre">Acre</option>
                    <option value="hectare">Hectare</option>
                    <option value="guntha">Guntha (Are)</option>
                    <option value="sqm">Square Meters (m²)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-xl bg-[#F4F6F1] border border-[#DCE2D7] p-4">
                  <p className="text-xs text-[#4E5D52]">Acres</p>
                  <p className="text-xl font-bold font-mono-tabular text-[#166534]">{inAcres.toFixed(3)}</p>
                </div>
                <div className="rounded-xl bg-[#F4F6F1] border border-[#DCE2D7] p-4">
                  <p className="text-xs text-[#4E5D52]">Hectares</p>
                  <p className="text-xl font-bold font-mono-tabular text-[#18291E]">{inHectares.toFixed(3)}</p>
                </div>
                <div className="rounded-xl bg-[#F4F6F1] border border-[#DCE2D7] p-4">
                  <p className="text-xs text-[#4E5D52]">Guntha</p>
                  <p className="text-xl font-bold font-mono-tabular text-[#18291E]">{inGuntha.toFixed(1)}</p>
                </div>
                <div className="rounded-xl bg-[#F4F6F1] border border-[#DCE2D7] p-4">
                  <p className="text-xs text-[#4E5D52]">Std. Bigha (2,500 m²)</p>
                  <p className="text-xl font-bold font-mono-tabular text-[#18291E]">{inStdBigha.toFixed(2)}</p>
                </div>
              </div>
              <p className="text-xs text-[#4E5D52]">{c.areaNote}</p>
            </div>
          )}

          {activeTab === 'irrigation' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{c.acresLabel}</label>
                  <input
                    type="number"
                    min={0.1}
                    step={0.25}
                    value={irrAcres}
                    onChange={(e) => setIrrAcres(Number(e.target.value) || 0)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{c.waterDepthLabel}</label>
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={waterMmDay}
                    onChange={(e) => setWaterMmDay(Number(e.target.value) || 0)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{c.pumpFlowLabel}</label>
                  <input
                    type="number"
                    min={100}
                    step={250}
                    value={flowLph}
                    onChange={(e) => setFlowLph(Number(e.target.value) || 0)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-[#F4F6F1] border border-[#DCE2D7] p-5 space-y-3">
                <div>
                  <p className="text-xs text-[#4E5D52]">{c.waterDailyNeed}</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#166534]">
                    {Math.round(dailyLitres).toLocaleString('en-IN')} L / day
                  </p>
                </div>
                <div className="pt-2 border-t border-[#DCE2D7]">
                  <p className="text-xs text-[#4E5D52]">{c.pumpHoursLabel}</p>
                  <p className="text-lg font-bold font-mono-tabular text-[#18291E]">
                    {runtimeHours.toFixed(2)} hrs / day
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'compost' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{c.acresLabel}</label>
                  <input
                    type="number"
                    min={0.1}
                    step={0.25}
                    value={compostAcres}
                    onChange={(e) => setCompostAcres(Number(e.target.value) || 0)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{c.compostRateLabel}</label>
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={compostTonnesPerAcre}
                    onChange={(e) => setCompostTonnesPerAcre(Number(e.target.value) || 0)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-[#F4F6F1] border border-[#DCE2D7] p-5 space-y-3">
                <div>
                  <p className="text-xs text-[#4E5D52]">{c.compostTotalLabel}</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#166534]">
                    {totalCompostTonnes.toFixed(1)} Tonnes
                  </p>
                </div>
                <div className="pt-2 border-t border-[#DCE2D7]">
                  <p className="text-xs text-[#4E5D52]">{c.trolleyEstimate}</p>
                  <p className="text-lg font-bold font-mono-tabular text-[#18291E]">
                    ~{totalTrolleys.toFixed(1)} trolleys / tanks
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-xl bg-[#FAF9F5] border border-[#DCE2D7] p-3.5 text-xs text-[#4E5D52] flex items-start gap-2">
            <Calculator className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
            <span>{c.safetyDisclaimer}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
