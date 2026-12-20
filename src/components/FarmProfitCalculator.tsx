import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { getLocaleTag, getUiStrings } from '../i18n';
import type { SupportedLanguage } from '../types/farmsetu';

type PresetId = 'soybean' | 'cotton' | 'wheat' | 'turmeric' | 'chana' | 'custom';

interface CropPreset {
  id: PresetId;
  seedPerAcre: number;
  fertilizerPerAcre: number;
  labourPerAcre: number;
  irrigationPerAcre: number;
  otherPerAcre: number;
  yieldQtlPerAcre: number;
  pricePerQtl: number;
}

const CROP_PRESETS: CropPreset[] = [
  { id: 'soybean', seedPerAcre: 2800, fertilizerPerAcre: 3200, labourPerAcre: 5500, irrigationPerAcre: 1200, otherPerAcre: 2200, yieldQtlPerAcre: 8, pricePerQtl: 4500 },
  { id: 'cotton', seedPerAcre: 1800, fertilizerPerAcre: 4800, labourPerAcre: 9500, irrigationPerAcre: 2800, otherPerAcre: 3500, yieldQtlPerAcre: 9, pricePerQtl: 6800 },
  { id: 'wheat', seedPerAcre: 2200, fertilizerPerAcre: 3400, labourPerAcre: 4500, irrigationPerAcre: 2600, otherPerAcre: 1800, yieldQtlPerAcre: 16, pricePerQtl: 2425 },
  { id: 'turmeric', seedPerAcre: 24000, fertilizerPerAcre: 8000, labourPerAcre: 15000, irrigationPerAcre: 5000, otherPerAcre: 6000, yieldQtlPerAcre: 20, pricePerQtl: 7200 },
  { id: 'chana', seedPerAcre: 2600, fertilizerPerAcre: 2200, labourPerAcre: 3800, irrigationPerAcre: 1400, otherPerAcre: 1500, yieldQtlPerAcre: 7.5, pricePerQtl: 5450 },
  { id: 'custom', seedPerAcre: 0, fertilizerPerAcre: 0, labourPerAcre: 0, irrigationPerAcre: 0, otherPerAcre: 0, yieldQtlPerAcre: 10, pricePerQtl: 3000 },
];

type LandUnit = 'acre' | 'hectare' | 'guntha' | 'bigha';

const UNIT_TO_ACRES: Record<LandUnit, number> = {
  acre: 1,
  hectare: 2.47105,
  guntha: 0.025,
  bigha: 0.625,
};

interface FarmProfitCalculatorProps {
  language?: SupportedLanguage;
}

export const FarmProfitCalculator: React.FC<FarmProfitCalculatorProps> = ({ language = 'en' }) => {
  const s = getUiStrings(language).profitCalc;
  const locale = getLocaleTag(language);

  const [selectedPreset, setSelectedPreset] = useState<PresetId>('soybean');
  const [cropName, setCropName] = useState('');
  const [landArea, setLandArea] = useState(2);
  const [landUnit, setLandUnit] = useState<LandUnit>('acre');

  const [seedCost, setSeedCost] = useState(CROP_PRESETS[0].seedPerAcre * 2);
  const [fertilizerCost, setFertilizerCost] = useState(CROP_PRESETS[0].fertilizerPerAcre * 2);
  const [labourCost, setLabourCost] = useState(CROP_PRESETS[0].labourPerAcre * 2);
  const [irrigationCost, setIrrigationCost] = useState(CROP_PRESETS[0].irrigationPerAcre * 2);
  const [otherCost, setOtherCost] = useState(CROP_PRESETS[0].otherPerAcre * 2);

  const [yieldPerAcreQtl, setYieldPerAcreQtl] = useState(CROP_PRESETS[0].yieldQtlPerAcre);
  const [sellingPriceQtl, setSellingPriceQtl] = useState(CROP_PRESETS[0].pricePerQtl);
  const [transportCost, setTransportCost] = useState(1800);
  const [commissionPct, setCommissionPct] = useState(2);

  const applyPreset = (presetId: PresetId, acresOverride?: number) => {
    setSelectedPreset(presetId);
    const p = CROP_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setCropName('');
    const acres = acresOverride ?? Math.max(0.05, landArea * UNIT_TO_ACRES[landUnit]);
    setSeedCost(Math.round(p.seedPerAcre * acres));
    setFertilizerCost(Math.round(p.fertilizerPerAcre * acres));
    setLabourCost(Math.round(p.labourPerAcre * acres));
    setIrrigationCost(Math.round(p.irrigationPerAcre * acres));
    setOtherCost(Math.round(p.otherPerAcre * acres));
    setYieldPerAcreQtl(p.yieldQtlPerAcre);
    setSellingPriceQtl(p.pricePerQtl);
  };

  const resetAll = () => {
    setLandArea(2);
    setLandUnit('acre');
    setTransportCost(1800);
    setCommissionPct(2);
    applyPreset('soybean', 2);
  };

  const calc = useMemo(() => {
    const acres = Math.max(0.01, landArea * UNIT_TO_ACRES[landUnit]);
    const cultivationCost =
      Math.max(0, seedCost) +
      Math.max(0, fertilizerCost) +
      Math.max(0, labourCost) +
      Math.max(0, irrigationCost) +
      Math.max(0, otherCost);
    const totalProductionQtl = Math.max(0, yieldPerAcreQtl) * acres;
    const grossRevenue = totalProductionQtl * Math.max(0, sellingPriceQtl);
    const commissionCost = grossRevenue * (Math.max(0, commissionPct) / 100);
    const totalInvestment = cultivationCost + Math.max(0, transportCost) + commissionCost;
    const netProfit = grossRevenue - totalInvestment;
    const profitPerAcre = netProfit / acres;
    const breakEvenPrice =
      totalProductionQtl > 0
        ? (cultivationCost + Math.max(0, transportCost)) /
          (totalProductionQtl * Math.max(0.01, 1 - Math.max(0, commissionPct) / 100))
        : 0;

    const breakdown = [
      { label: s.breakdownLabour, value: Math.max(0, labourCost), color: '#166534' },
      { label: s.breakdownFertilizer, value: Math.max(0, fertilizerCost), color: '#2F855A' },
      { label: s.breakdownSeed, value: Math.max(0, seedCost), color: '#68A357' },
      { label: s.breakdownIrrigation, value: Math.max(0, irrigationCost), color: '#B7791F' },
      { label: s.breakdownTransport, value: Math.max(0, transportCost) + commissionCost, color: '#8C6239' },
      { label: s.breakdownOther, value: Math.max(0, otherCost), color: '#718096' },
    ];
    const maxItem = Math.max(1, ...breakdown.map((b) => b.value));

    return {
      acres,
      totalInvestment,
      totalProductionQtl,
      grossRevenue,
      netProfit,
      profitPerAcre,
      breakEvenPrice,
      commissionCost,
      breakdown,
      maxItem,
    };
  }, [
    landArea,
    landUnit,
    seedCost,
    fertilizerCost,
    labourCost,
    irrigationCost,
    otherCost,
    yieldPerAcreQtl,
    sellingPriceQtl,
    transportCost,
    commissionPct,
    s,
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#18291E]">{s.title}</h3>
          <p className="text-xs text-[#4E5D52]">{s.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="min-h-[36px] px-3 rounded-lg border border-[#CED6C8] bg-white text-xs font-medium text-[#3B4C40] hover:bg-[#F2F4EF] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{s.resetBtn}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                {s.cropPreset}
              </label>
              <select
                value={selectedPreset}
                onChange={(e) => applyPreset(e.target.value as PresetId)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
              >
                {CROP_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {s.presets[p.id]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{s.landArea}</label>
              <input
                type="number"
                min={0.05}
                step={0.25}
                value={landArea}
                onChange={(e) => setLandArea(Number(e.target.value) || 0)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{s.unit}</label>
              <select
                value={landUnit}
                onChange={(e) => setLandUnit(e.target.value as LandUnit)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
              >
                <option value="acre">{s.unitAcre}</option>
                <option value="hectare">{s.unitHectare}</option>
                <option value="guntha">{s.unitGuntha}</option>
                <option value="bigha">{s.unitBigha}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2 border-t border-[#ECEFE8]">
            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{s.seedCost}</label>
              <input
                type="number"
                min={0}
                value={seedCost}
                onChange={(e) => setSeedCost(Number(e.target.value) || 0)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{s.fertilizerCost}</label>
              <input
                type="number"
                min={0}
                value={fertilizerCost}
                onChange={(e) => setFertilizerCost(Number(e.target.value) || 0)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{s.labourCost}</label>
              <input
                type="number"
                min={0}
                value={labourCost}
                onChange={(e) => setLabourCost(Number(e.target.value) || 0)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{s.irrigationCost}</label>
              <input
                type="number"
                min={0}
                value={irrigationCost}
                onChange={(e) => setIrrigationCost(Number(e.target.value) || 0)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{s.otherCost}</label>
              <input
                type="number"
                min={0}
                value={otherCost}
                onChange={(e) => setOtherCost(Number(e.target.value) || 0)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{s.cropLabel}</label>
              <input
                type="text"
                value={cropName}
                placeholder={s.presets[selectedPreset]}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2 border-t border-[#ECEFE8]">
            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{s.yieldQtlAcre}</label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={yieldPerAcreQtl}
                onChange={(e) => setYieldPerAcreQtl(Number(e.target.value) || 0)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{s.sellingPriceQtl}</label>
              <input
                type="number"
                min={0}
                step={50}
                value={sellingPriceQtl}
                onChange={(e) => setSellingPriceQtl(Number(e.target.value) || 0)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{s.transportHandling}</label>
              <input
                type="number"
                min={0}
                value={transportCost}
                onChange={(e) => setTransportCost(Number(e.target.value) || 0)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{s.commissionPct}</label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.5}
                value={commissionPct}
                onChange={(e) => setCommissionPct(Number(e.target.value) || 0)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#F4F6F1] border border-[#DCE2D7] p-4 sm:p-5 space-y-5">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-white border border-[#DCE2D7] rounded-xl p-3">
              <p className="text-[#4E5D52]">{s.totalInvestment}</p>
              <p className="text-base sm:text-lg font-bold font-mono-tabular text-[#18291E] mt-0.5">
                ₹{Math.round(calc.totalInvestment).toLocaleString(locale)}
              </p>
            </div>
            <div className="bg-white border border-[#DCE2D7] rounded-xl p-3">
              <p className="text-[#4E5D52]">{s.grossRevenue}</p>
              <p className="text-base sm:text-lg font-bold font-mono-tabular text-[#18291E] mt-0.5">
                ₹{Math.round(calc.grossRevenue).toLocaleString(locale)}
              </p>
            </div>
            <div className="bg-white border border-[#DCE2D7] rounded-xl p-3">
              <p className="text-[#4E5D52]">
                {calc.netProfit >= 0 ? s.estNetProfit : s.estNetLoss}
              </p>
              <p
                className={`text-base sm:text-lg font-bold font-mono-tabular mt-0.5 ${
                  calc.netProfit >= 0 ? 'text-[#166534]' : 'text-[#B91C1C]'
                }`}
              >
                {calc.netProfit >= 0 ? '' : '-'}₹
                {Math.round(Math.abs(calc.netProfit)).toLocaleString(locale)}
              </p>
            </div>
            <div className="bg-white border border-[#DCE2D7] rounded-xl p-3">
              <p className="text-[#4E5D52]">{s.profitPerAcre}</p>
              <p
                className={`text-base sm:text-lg font-bold font-mono-tabular mt-0.5 ${
                  calc.profitPerAcre >= 0 ? 'text-[#166534]' : 'text-[#B91C1C]'
                }`}
              >
                {calc.profitPerAcre >= 0 ? '' : '-'}₹
                {Math.round(Math.abs(calc.profitPerAcre)).toLocaleString(locale)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-[#DCE2D7]">
            <div>
              <p className="text-[#4E5D52]">{s.estProduction}</p>
              <p className="font-mono-tabular font-bold text-[#18291E]">
                {calc.totalProductionQtl.toFixed(1)} qtl ({calc.acres.toFixed(2)} {s.acresUnit})
              </p>
            </div>
            <div className="text-right">
              <p className="text-[#4E5D52]">{s.breakEvenPrice}</p>
              <p className="font-mono-tabular font-bold text-[#166534]">
                ₹{Math.round(calc.breakEvenPrice).toLocaleString(locale)} / qtl
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#DCE2D7]">
            <p className="text-xs font-bold text-[#18291E]">{s.costBreakdown}</p>
            <div className="space-y-2">
              {calc.breakdown.map((item) => {
                const pct =
                  calc.totalInvestment > 0 ? (item.value / calc.totalInvestment) * 100 : 0;
                const widthPct = Math.max(0, Math.min(100, (item.value / calc.maxItem) * 100));
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-[11px] gap-2">
                      <span className="text-[#3B4C40] truncate">{item.label}</span>
                      <span className="font-mono-tabular text-[#18291E] shrink-0">
                        ₹{Math.round(item.value).toLocaleString(locale)} ({pct.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white overflow-hidden border border-[#DCE2D7]">
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{ width: `${widthPct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
