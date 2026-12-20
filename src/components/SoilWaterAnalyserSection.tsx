import React, { useState } from 'react';
import { AlertCircle, Droplets, FileText, Layers, Loader2, ShieldCheck, Upload } from 'lucide-react';
import { INDIA_STATES_AND_UTS } from '../data/indiaLocations';
import { getUiStrings, TRANSLATIONS } from '../i18n';
import { saveConsultationDualLayer } from '../lib/firebase';
import type {
  ReportAnalysisResult,
  SavedConsultationReceipt,
  SupportedLanguage,
  UploadedFilePayload,
} from '../types/farmsetu';
import { SolutionComparison } from './SolutionComparison';

interface SoilWaterAnalyserSectionProps {
  language: SupportedLanguage;
  onConsultationSaved: (receipt: SavedConsultationReceipt) => void;
}

const SOIL_PARAM_FIELDS = [
  { key: 'pH', label: 'Soil pH', placeholder: 'e.g. 7.6' },
  { key: 'EC', label: 'EC (dS/m)', placeholder: 'e.g. 0.45' },
  { key: 'Organic Carbon', label: 'Organic Carbon (%)', placeholder: 'e.g. 0.38' },
  { key: 'Nitrogen', label: 'Nitrogen N (kg/ha)', placeholder: 'e.g. 195' },
  { key: 'Phosphorus', label: 'Phosphorus P (kg/ha)', placeholder: 'e.g. 16' },
  { key: 'Potassium', label: 'Potassium K (kg/ha)', placeholder: 'e.g. 240' },
  { key: 'Sulphur', label: 'Sulphur S (ppm)', placeholder: 'e.g. 9' },
  { key: 'Zinc', label: 'Zinc Zn (ppm)', placeholder: 'e.g. 0.42' },
  { key: 'Soil Texture', label: 'Soil Texture', placeholder: 'e.g. Clay Loam' },
];

const WATER_PARAM_FIELDS = [
  { key: 'pH', label: 'Water pH', placeholder: 'e.g. 7.9' },
  { key: 'EC', label: 'EC (dS/m)', placeholder: 'e.g. 1.65' },
  { key: 'TDS', label: 'TDS (mg/L)', placeholder: 'e.g. 1050' },
  { key: 'SAR', label: 'SAR (meq/L)', placeholder: 'e.g. 8.4' },
  { key: 'RSC', label: 'RSC (meq/L)', placeholder: 'e.g. 1.8' },
  { key: 'Chloride', label: 'Chloride Cl (meq/L)', placeholder: 'e.g. 5.2' },
  { key: 'Sodium', label: 'Sodium Na (meq/L)', placeholder: 'e.g. 4.1' },
  { key: 'Boron', label: 'Boron B (ppm)', placeholder: 'e.g. 0.4' },
];

const STATUS_STYLES: Record<string, string> = {
  optimal: 'text-[#166534] font-semibold',
  low: 'text-[#B45309] font-semibold',
  high: 'text-[#B45309] font-semibold',
  critical: 'text-[#B91C1C] font-semibold',
  not_tested: 'text-[#6B7280]',
};

export const SoilWaterAnalyserSection: React.FC<SoilWaterAnalyserSectionProps> = ({
  language,
  onConsultationSaved,
}) => {
  const t = TRANSLATIONS[language];
  const s = getUiStrings(language);
  const [reportType, setReportType] = useState<'soil' | 'water'>('soil');
  const [stateName, setStateName] = useState('Maharashtra');
  const [district, setDistrict] = useState('Nagpur');
  const [file, setFile] = useState<UploadedFilePayload | undefined>();
  const [manualParams, setManualParams] = useState<Record<string, string>>({});
  const [consentResearch, setConsentResearch] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ReportAnalysisResult | null>(null);

  const activeFields = reportType === 'soil' ? SOIL_PARAM_FIELDS : WATER_PARAM_FIELDS;
  const activeStateObj = INDIA_STATES_AND_UTS.find((st) => st.name === stateName) || INDIA_STATES_AND_UTS[0];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) {
      setErrorMsg(s.errors.reportTooLarge);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setFile({
        name: f.name,
        mimeType: f.type || 'application/pdf',
        base64Data: dataUrl.split(',')[1] || '',
        sizeBytes: f.size,
      });
    };
    reader.readAsDataURL(f);
    e.target.value = '';
  };

  const runAnalysis = async (demoMode: boolean) => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const resp = await fetch('/api/analyze-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportType,
          district: district.trim() || 'Nagpur',
          state: stateName.trim() || 'Maharashtra',
          language,
          file: file
            ? {
                name: file.name,
                mimeType: file.mimeType,
                base64Data: file.base64Data,
                sizeBytes: file.sizeBytes,
              }
            : undefined,
          manualParameters: manualParams,
          demoMode,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || s.errors.reportAnalyzeFailed);
      }
      const reportRes = data as ReportAnalysisResult;
      setResult(reportRes);

      try {
        const receipt = await saveConsultationDualLayer({
          district: district.trim() || 'Nagpur',
          state: stateName.trim() || 'Maharashtra',
          language,
          consultationType: reportType === 'soil' ? 'soil_report' : 'water_report',
          crop: reportRes.suitableCrops[0] || 'Multi-crop soil/water profile',
          category: reportType === 'soil' ? 'soil_health' : 'water_quality',
          primaryIssue: reportRes.overallHealthSummary.slice(0, 220),
          problemDescription: `${reportType.toUpperCase()} report analysis`,
          diagnosisSummary: reportRes.overallHealthSummary,
          confidenceLevel: 'high',
          recommendedOption: 'solution_a',
          soilStatus: reportType === 'soil' ? reportRes.overallHealthSummary.slice(0, 110) : undefined,
          waterStatus: reportType === 'water' ? reportRes.overallHealthSummary.slice(0, 110) : undefined,
          consentResearchSharing: consentResearch,
        });
        onConsultationSaved(receipt);
      } catch {
        // Non-blocking receipt save
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : s.errors.reportAnalyzeFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="reports" className="py-12 sm:py-16 border-t border-[#E3E6DE] bg-[#F4F6F1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold text-[#166534]">{s.nav.tools['soil-water'].label}</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
              {t.reportsSectionTitle}
            </h2>
            <p className="text-base text-[#4E5D52] leading-relaxed">{t.reportsSectionSub}</p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[#E3E7DD] shrink-0 self-start">
            <button
              type="button"
              onClick={() => {
                setReportType('soil');
                setResult(null);
                setManualParams({});
                setErrorMsg(null);
              }}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                reportType === 'soil'
                  ? 'bg-white text-[#166534] shadow-sm'
                  : 'text-[#3B4C40] hover:text-[#18291E]'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>{t.soilTab}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setReportType('water');
                setResult(null);
                setManualParams({});
                setErrorMsg(null);
              }}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                reportType === 'water'
                  ? 'bg-white text-[#166534] shadow-sm'
                  : 'text-[#3B4C40] hover:text-[#18291E]'
              }`}
            >
              <Droplets className="w-4 h-4 shrink-0" />
              <span>{t.waterTab}</span>
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-dashed border-[#9DB2A2] bg-[#FAF9F5] p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#18291E] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#166534]" />
                  Upload {reportType === 'soil' ? 'Soil Health Card / Soil' : 'Irrigation Water'} Lab Report
                </p>
                <p className="text-xs text-[#4E5D52]">
                  Supports PDF, JPG, PNG up to 10 MB. AI extracts only values printed on your report.
                </p>
              </div>

              {file && (
                <div className="rounded-lg bg-white border border-[#DCE2D7] px-3 py-2 text-xs font-medium text-[#18291E] flex items-center justify-between gap-2">
                  <span className="truncate">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => setFile(undefined)}
                    className="text-red-700 hover:underline shrink-0"
                  >
                    Remove
                  </button>
                </div>
              )}

              <label className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#166534] text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer hover:bg-[#14532D] transition-colors">
                <Upload className="w-4 h-4 shrink-0" />
                <span>{file ? 'Change Report File' : 'Upload Report (PDF/JPG/PNG)'}</span>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  onChange={handleFileSelect}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">{t.stateLabel}</label>
                  <select
                    value={stateName}
                    onChange={(e) => {
                      setStateName(e.target.value);
                      const found = INDIA_STATES_AND_UTS.find((s) => s.name === e.target.value);
                      if (found?.districts[0]) setDistrict(found.districts[0]);
                    }}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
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
                    className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                  >
                    {activeStateObj.districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {activeFields.map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs font-medium text-[#4E5D52] mb-1">{field.label}</label>
                    <input
                      type="text"
                      value={manualParams[field.key] || ''}
                      onChange={(e) =>
                        setManualParams((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                      className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-[#4E5D52]">
            <input
              id="report-consent"
              type="checkbox"
              checked={consentResearch}
              onChange={(e) => setConsentResearch(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#166534] cursor-pointer shrink-0"
            />
            <label htmlFor="report-consent" className="cursor-pointer space-y-0.5">
              <span className="block font-semibold text-[#18291E]">{t.consentTitle}</span>
              <span className="block text-[#4E5D52]">{t.consentBody}</span>
            </label>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 flex items-center gap-2.5 text-sm text-[#991B1B]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => runAnalysis(false)}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{t.analyseReportBtn}</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => runAnalysis(true)}
              className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#CED6C8] bg-white text-sm font-medium text-[#3B4C40] hover:bg-[#F2F4EF] transition-colors cursor-pointer"
            >
              {t.sampleReportBtn}
            </button>
          </div>
        </div>

        {/* Report Result */}
        {result && (
          <div className="space-y-6">
            <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#ECEFE8]">
                <div>
                  <p className="text-xs text-[#4E5D52]">
                    {result.modelUsed} · {result.analysisMode === 'demo_sample' ? 'Sample Demonstration' : 'Live AI Extraction'}
                  </p>
                  <h3 className="text-xl font-bold text-[#18291E] mt-0.5">{result.overallHealthSummary}</h3>
                </div>
              </div>

              <div className="rounded-xl bg-[#F2F4EF] border border-[#DCE2D7] p-4">
                <p className="text-xs font-semibold text-[#166534] mb-1">Simple Local-Language Explanation</p>
                <p className="text-sm text-[#18291E] leading-relaxed">{result.simpleLocalExplanation}</p>
              </div>

              {/* Parameter Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#DCE2D7] text-xs text-[#4E5D52]">
                      <th className="py-2.5 pr-4 font-semibold">Parameter</th>
                      <th className="py-2.5 pr-4 font-semibold">Measured</th>
                      <th className="py-2.5 pr-4 font-semibold">ICAR Reference</th>
                      <th className="py-2.5 pr-4 font-semibold">Status</th>
                      <th className="py-2.5 font-semibold">Farmer Meaning</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEFE8]">
                    {result.extractedParameters.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-3 pr-4 font-medium text-[#18291E] whitespace-nowrap">{row.parameter}</td>
                        <td className="py-3 pr-4 font-mono-tabular text-[#18291E] whitespace-nowrap">
                          {row.measuredValue} {row.unit !== 'class' ? row.unit : ''}
                        </td>
                        <td className="py-3 pr-4 font-mono-tabular text-xs text-[#4E5D52] whitespace-nowrap">
                          {row.icarReferenceRange}
                        </td>
                        <td className={`py-3 pr-4 text-xs whitespace-nowrap ${STATUS_STYLES[row.status] || ''}`}>
                          {row.status === 'not_tested' ? 'Not Tested' : row.status.toUpperCase()}
                        </td>
                        <td className="py-3 text-xs text-[#3B4C40] min-w-[220px]">{row.simpleExplanation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {result.missingParameters.length > 0 && (
                <p className="text-xs text-[#4E5D52]">
                  <strong>Missing / Not Tested Parameters (Never Assumed):</strong>{' '}
                  {result.missingParameters.join(', ')}
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-[#18291E]">Suitable Crops for These Results</h4>
                  <p className="text-sm text-[#3B4C40] leading-relaxed">{result.suitableCrops.join(' · ')}</p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-[#18291E]">Long-Term Soil & Water Plan</h4>
                  <ul className="space-y-1 text-sm text-[#3B4C40]">
                    {result.longTermPlan.map((step, i) => (
                      <li key={i}>· {step}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl bg-[#FAF9F5] border border-[#DCE2D7] p-3.5 flex items-start gap-2.5 text-xs text-[#4E5D52]">
                <ShieldCheck className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                <span>{result.safetyAndLabNotice}</span>
              </div>
            </div>

            <SolutionComparison
              solutionA={result.improvementPlan.immediateSolutionA}
              solutionB={result.improvementPlan.scientificSolutionB}
              recommendedOption="solution_a"
              recommendationReason="Begin with low-cost organic buffering and moisture management (Solution A) while consulting your local KVK for exact lab-calibrated nutrient or gypsum dosing (Solution B)."
              safetyNotice={result.safetyAndLabNotice}
            />
          </div>
        )}
      </div>
    </section>
  );
};
