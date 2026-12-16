import React, { useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  CloudSun,
  FileText,
  FlaskConical,
  HelpCircle,
  Loader2,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { saveConsultationDualLayer, submitFarmerFeedback } from '../lib/firebase';
import type {
  CropDiagnosisResult,
  SavedConsultationReceipt,
  SupportedLanguage,
  UploadedFilePayload,
} from '../types/farmsetu';
import { SolutionComparison } from './SolutionComparison';

interface FarmerDiagnosisSectionProps {
  language: SupportedLanguage;
  onConsultationSaved: (receipt: SavedConsultationReceipt) => void;
  onInsightsUpdated: () => void;
}

const MAX_BYTES = 5 * 1024 * 1024;

function readFileAsBase64(file: File): Promise<UploadedFilePayload> {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_BYTES) {
      reject(new Error(`${file.name} exceeds 5 MB limit.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64Data = dataUrl.split(',')[1] || '';
      resolve({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        base64Data,
        sizeBytes: file.size,
        previewUrl: file.type.startsWith('image/') ? dataUrl : undefined,
      });
    };
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

export const FarmerDiagnosisSection: React.FC<FarmerDiagnosisSectionProps> = ({
  language,
  onConsultationSaved,
  onInsightsUpdated,
}) => {
  const t = TRANSLATIONS[language];

  const [farmerName, setFarmerName] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('Nagpur');
  const [stateName, setStateName] = useState('Maharashtra');
  const [pinCode, setPinCode] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [cropImages, setCropImages] = useState<UploadedFilePayload[]>([]);
  const [soilReport, setSoilReport] = useState<UploadedFilePayload | undefined>();
  const [waterReport, setWaterReport] = useState<UploadedFilePayload | undefined>();
  const [consentResearch, setConsentResearch] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [apiSetupNeeded, setApiSetupNeeded] = useState(false);
  const [result, setResult] = useState<CropDiagnosisResult | null>(null);
  const [savedReceipt, setSavedReceipt] = useState<SavedConsultationReceipt | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const [feedbackStatus, setFeedbackStatus] = useState<
    'implemented' | 'partially_implemented' | 'unsuccessful' | 'resolved' | 'persists'
  >('implemented');
  const [feedbackNotes, setFeedbackNotes] = useState('');
  const [yieldObservation, setYieldObservation] = useState('');
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [feedbackSaved, setFeedbackSaved] = useState(false);

  const handleCropPhotosChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const files = Array.from(e.target.files || []).slice(0, 4 - cropImages.length);
    try {
      const loaded = await Promise.all(files.map(readFileAsBase64));
      setCropImages((prev) => [...prev, ...loaded].slice(0, 4));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read selected image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleReportChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'soil' | 'water'
  ) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const loaded = await readFileAsBase64(file);
      if (kind === 'soil') setSoilReport(loaded);
      else setWaterReport(loaded);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read report file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleLoadSamplePhoto = async () => {
    setErrorMsg(null);
    try {
      const resp = await fetch('/src/assets/images/crop_diagnosis_sample_1797398212167.jpg');
      const blob = await resp.blob();
      const file = new File([blob], 'sample_cotton_leaves.jpg', { type: 'image/jpeg' });
      const loaded = await readFileAsBase64(file);
      setCropImages([loaded]);
      if (!problemDescription.trim()) {
        setProblemDescription('My cotton plants have yellow leaves with small spots and growth is slow.');
      }
    } catch {
      setErrorMsg('Sample photo could not be loaded. Please upload a photo from your device.');
    }
  };

  const runDiagnosis = async (demoMode: boolean) => {
    setErrorMsg(null);
    setApiSetupNeeded(false);
    setSaveNotice(null);
    setFeedbackSaved(false);

    if (!district.trim() || !stateName.trim()) {
      setErrorMsg('Please enter your District and State so advice matches local conditions.');
      return;
    }

    if (!demoMode && !problemDescription.trim() && cropImages.length === 0 && !soilReport && !waterReport) {
      setErrorMsg('Please upload a crop photo, soil/water report, or describe your problem.');
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerName: farmerName.trim() || undefined,
          village: village.trim() || undefined,
          district: district.trim(),
          state: stateName.trim(),
          pinCode: pinCode.trim() || undefined,
          language,
          problemDescription: problemDescription.trim(),
          cropImages: cropImages.map((img) => ({
            name: img.name,
            mimeType: img.mimeType,
            base64Data: img.base64Data,
            sizeBytes: img.sizeBytes,
          })),
          soilReport: soilReport
            ? {
                name: soilReport.name,
                mimeType: soilReport.mimeType,
                base64Data: soilReport.base64Data,
                sizeBytes: soilReport.sizeBytes,
              }
            : undefined,
          waterReport: waterReport
            ? {
                name: waterReport.name,
                mimeType: waterReport.mimeType,
                base64Data: waterReport.base64Data,
                sizeBytes: waterReport.sizeBytes,
              }
            : undefined,
          demoMode,
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        if (data?.code === 'API_NOT_CONFIGURED') {
          setApiSetupNeeded(true);
        }
        throw new Error(data?.error || 'Diagnosis request failed.');
      }

      const diag = data as CropDiagnosisResult;
      setResult(diag);

      // Persist Layer A (and Layer B if farmer explicitly consented)
      try {
        const consultationType =
          soilReport && waterReport
            ? 'combined'
            : soilReport
            ? 'combined'
            : waterReport
            ? 'combined'
            : 'crop_diagnosis';
        const receipt = await saveConsultationDualLayer({
          farmerName,
          village,
          district,
          state: stateName,
          pinCode,
          language,
          consultationType,
          crop: diag.identifiedCrop,
          category: diag.category,
          primaryIssue: diag.primaryIssueShort,
          problemDescription: problemDescription || 'Image/report submission',
          diagnosisSummary: `${diag.identifiedCrop}: ${diag.primaryIssueShort}. Recommended: ${diag.recommendedOption}.`,
          confidenceLevel: diag.confidenceLevel,
          recommendedOption: diag.recommendedOption,
          consentResearchSharing: consentResearch,
        });
        setSavedReceipt(receipt);
        onConsultationSaved(receipt);
        if (consentResearch) {
          onInsightsUpdated();
        }
        setSaveNotice(
          consentResearch
            ? `Saved privately (Receipt ${receipt.receiptCode}) and contributed anonymised insights (no name/village/PIN).`
            : `Saved privately to your device receipt (${receipt.receiptCode}). Not shared with research dataset.`
        );
      } catch (dbErr) {
        console.warn('Could not save consultation receipt to Firestore:', dbErr);
        setSaveNotice('Analysis complete. Cloud receipt storage could not be reached right now.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to complete analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!savedReceipt) return;
    setFeedbackSubmitting(true);
    try {
      await submitFarmerFeedback({
        receipt: savedReceipt,
        feedbackStatus,
        feedbackNotes,
        yieldObservation,
      });
      setFeedbackSaved(true);
      onInsightsUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save feedback.');
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  return (
    <section id="diagnose" className="py-12 sm:py-16 border-t border-[#E3E6DE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold text-[#166534]">01. Farmer Diagnostic Workspace</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
            {t.diagnoseSectionTitle}
          </h2>
          <p className="text-base text-[#4E5D52] leading-relaxed">{t.diagnoseSectionSub}</p>
        </div>

        {/* Input Form Card */}
        <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-8 space-y-6">
          {/* Farmer Location & Optional Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="farmer-name" className="block text-xs font-semibold text-[#3B4C40]">
                {t.farmerNameLabel}
              </label>
              <input
                id="farmer-name"
                type="text"
                value={farmerName}
                onChange={(e) => setFarmerName(e.target.value)}
                placeholder={t.farmerNamePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E] focus:outline-none focus:ring-2 focus:ring-[#166534]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="farmer-village" className="block text-xs font-semibold text-[#3B4C40]">
                {t.villageLabel}
              </label>
              <input
                id="farmer-village"
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="e.g. Katol"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E] focus:outline-none focus:ring-2 focus:ring-[#166534]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="farmer-district" className="block text-xs font-semibold text-[#3B4C40]">
                {t.districtLabel}
              </label>
              <input
                id="farmer-district"
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g. Nagpur"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E] focus:outline-none focus:ring-2 focus:ring-[#166534]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="farmer-state" className="block text-xs font-semibold text-[#3B4C40]">
                {t.stateLabel}
              </label>
              <input
                id="farmer-state"
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="e.g. Maharashtra"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E] focus:outline-none focus:ring-2 focus:ring-[#166534]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="farmer-pin" className="block text-xs font-semibold text-[#3B4C40]">
                {t.pinCodeLabel}
              </label>
              <input
                id="farmer-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                placeholder="e.g. 441302"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm font-mono-tabular text-[#18291E] focus:outline-none focus:ring-2 focus:ring-[#166534]"
              />
            </div>
          </div>

          {/* 3 Large Farmer-Friendly Upload Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 1. Crop Photographs */}
            <div className="rounded-2xl border border-dashed border-[#9DB2A2] bg-[#F7F9F5] p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#18291E] flex items-center gap-2">
                  <Camera className="w-4 h-4 text-[#166534] shrink-0" />
                  {t.uploadPhotosTitle}
                </p>
                <p className="text-xs text-[#4E5D52]">{t.uploadPhotosSub}</p>
              </div>

              {cropImages.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {cropImages.map((img, idx) => (
                    <div key={idx} className="relative rounded-lg overflow-hidden border border-[#DCE2D7] bg-white">
                      {img.previewUrl ? (
                        <img
                          src={img.previewUrl}
                          alt={`Uploaded crop sample ${idx + 1}`}
                          className="w-full h-20 object-cover"
                        />
                      ) : (
                        <div className="h-20 flex items-center justify-center text-xs p-2">{img.name}</div>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove ${img.name}`}
                        onClick={() => setCropImages((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1 right-1 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#166534] text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer hover:bg-[#14532D] transition-colors">
                  <Upload className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">
                    {cropImages.length > 0 ? `Add More Photos (${cropImages.length}/4)` : 'Select Crop Photos'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleCropPhotosChange}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleLoadSamplePhoto}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#CED6C8] bg-white text-xs font-medium text-[#3B4C40] hover:bg-[#F2F4EF] transition-colors cursor-pointer"
                >
                  {t.loadSamplePhoto}
                </button>
              </div>
            </div>

            {/* 2. Soil Testing Report */}
            <div className="rounded-2xl border border-dashed border-[#9DB2A2] bg-[#F7F9F5] p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#18291E] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#166534] shrink-0" />
                  {t.uploadSoilTitle}
                </p>
                <p className="text-xs text-[#4E5D52]">PDF, JPG or PNG (max 5 MB)</p>
              </div>

              {soilReport && (
                <div className="rounded-lg bg-white border border-[#DCE2D7] p-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#18291E] truncate">{soilReport.name}</span>
                  <button
                    type="button"
                    aria-label="Remove soil report"
                    onClick={() => setSoilReport(undefined)}
                    className="text-stone-500 hover:text-red-700 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              <label className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#166534] bg-white text-[#166534] text-sm font-medium flex items-center justify-center gap-2 cursor-pointer hover:bg-[#F2F4EF] transition-colors">
                <Upload className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">{soilReport ? 'Replace Soil Report' : 'Upload Soil Report'}</span>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  onChange={(e) => handleReportChange(e, 'soil')}
                  className="sr-only"
                />
              </label>
            </div>

            {/* 3. Water Testing Report */}
            <div className="rounded-2xl border border-dashed border-[#9DB2A2] bg-[#F7F9F5] p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#18291E] flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-[#166534] shrink-0" />
                  {t.uploadWaterTitle}
                </p>
                <p className="text-xs text-[#4E5D52]">PDF, JPG or PNG (max 5 MB)</p>
              </div>

              {waterReport && (
                <div className="rounded-lg bg-white border border-[#DCE2D7] p-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#18291E] truncate">{waterReport.name}</span>
                  <button
                    type="button"
                    aria-label="Remove water report"
                    onClick={() => setWaterReport(undefined)}
                    className="text-stone-500 hover:text-red-700 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              <label className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#166534] bg-white text-[#166534] text-sm font-medium flex items-center justify-center gap-2 cursor-pointer hover:bg-[#F2F4EF] transition-colors">
                <Upload className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">{waterReport ? 'Replace Water Report' : 'Upload Water Report'}</span>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  onChange={(e) => handleReportChange(e, 'water')}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {/* Problem Description */}
          <div className="space-y-1.5">
            <label htmlFor="problem-desc" className="block text-xs font-semibold text-[#3B4C40]">
              {t.problemLabel}
            </label>
            <textarea
              id="problem-desc"
              rows={3}
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
              placeholder={t.problemPlaceholder}
              className="w-full px-4 py-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E] focus:outline-none focus:ring-2 focus:ring-[#166534]"
            />
          </div>

          {/* Separate Optional Consent */}
          <div className="rounded-xl bg-[#F2F4EF] border border-[#DCE2D7] p-4 flex items-start gap-3">
            <input
              id="research-consent"
              type="checkbox"
              checked={consentResearch}
              onChange={(e) => setConsentResearch(e.target.checked)}
              className="mt-1 w-5 h-5 accent-[#166534] rounded cursor-pointer shrink-0"
            />
            <label htmlFor="research-consent" className="space-y-1 cursor-pointer">
              <span className="block text-sm font-semibold text-[#18291E]">{t.consentTitle}</span>
              <span className="block text-xs text-[#4E5D52] leading-relaxed">{t.consentBody}</span>
            </label>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-4 flex items-start gap-3 text-sm text-[#991B1B]">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p>{errorMsg}</p>
                {apiSetupNeeded && (
                  <button
                    type="button"
                    onClick={() => runDiagnosis(true)}
                    className="px-3.5 py-2 rounded-lg bg-[#991B1B] text-white text-xs font-medium hover:bg-[#7F1D1D] transition-colors cursor-pointer"
                  >
                    Run Labelled Sample Demonstration Instead
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => runDiagnosis(false)}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{loading ? t.analyzingButton : t.analyzeButton}</span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => runDiagnosis(true)}
              className="min-h-[48px] px-5 py-3 rounded-xl border border-[#CED6C8] bg-white text-[#3B4C40] text-sm font-medium hover:bg-[#F2F4EF] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {t.demoModeButton}
            </button>
          </div>
        </div>

        {/* Diagnosis Output */}
        {result && (
          <div className="space-y-6">
            {result.analysisMode === 'demo_sample' && (
              <div className="rounded-xl bg-[#FEF3C7] border border-[#FCD34D] p-4 text-sm text-[#92400E]">
                <strong>Demonstration Mode Output:</strong> This is a labelled scientific reference case so you can inspect FarmSetu&apos;s diagnostic format. Submit your real photo/report with live Gemini AI for field-specific analysis.
              </div>
            )}

            {saveNotice && savedReceipt && (
              <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-sm text-[#065F46]">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">{saveNotice}</p>
                    <p className="text-xs text-[#047857] mt-0.5">
                      Save your Consultation Receipt Code{' '}
                      <span className="font-mono-tabular font-semibold">{savedReceipt.receiptCode}</span> to submit outcome feedback or withdraw consent later.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Overview & Uncertainty Card */}
            <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-8 space-y-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-[#ECEFE8]">
                <div className="space-y-1">
                  <p className="text-xs text-[#4E5D52]">
                    {result.modelUsed} · Confidence: {result.confidenceLevel.replace('_', ' ')}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#18291E]">
                    Identified Crop: {result.identifiedCrop}
                  </h3>
                  <p className="text-sm text-[#3B4C40]">{result.primaryIssueShort}</p>
                </div>

                {result.weather && (
                  <div className="rounded-xl bg-[#F7F9F5] border border-[#DCE2D7] px-4 py-3 text-xs text-[#3B4C40] flex items-start gap-2.5 shrink-0">
                    <CloudSun className="w-4 h-4 text-[#166534] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-[#18291E]">
                        {result.weather.district}, {result.weather.state} Weather
                      </p>
                      <p className="font-mono-tabular mt-0.5">{result.weather.summary}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Visible Symptoms & Possible Causes */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-[#18291E]">Visible Symptoms Observed</h4>
                    <ul className="space-y-1.5 text-sm text-[#3B4C40]">
                      {result.visibleSymptoms.map((s, idx) => (
                        <li key={idx}>· {s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-[#18291E]">Possible Causes (With Evidence Basis)</h4>
                    <div className="space-y-2">
                      {result.possibleCauses.map((c, idx) => (
                        <div key={idx} className="rounded-xl bg-[#FAF9F5] border border-[#E3E6DE] p-3 text-sm">
                          <p className="font-medium text-[#18291E]">{c.cause}</p>
                          <p className="text-xs text-[#4E5D52] mt-1">
                            Likelihood: {c.likelihood} · Basis:{' '}
                            {c.evidenceStatus === 'established_agronomy'
                              ? 'Established agronomy'
                              : 'Field hypothesis (needs verification)'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Uncertainty & Missing Info */}
                <div className="space-y-4">
                  <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-4 space-y-1.5">
                    <h4 className="text-xs font-semibold text-[#92400E] flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 shrink-0" />
                      Scientific Uncertainty Disclosure
                    </h4>
                    <p className="text-sm text-[#78350F] leading-relaxed">{result.uncertaintyExplanation}</p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-[#18291E]">Missing Information & Field Checks Needed</h4>
                    <ul className="space-y-1 text-sm text-[#4E5D52]">
                      {result.missingInformation.map((m, idx) => (
                        <li key={idx}>· {m}</li>
                      ))}
                    </ul>
                    <p className="text-xs font-semibold text-[#166534] pt-2">Recommended Observations / Lab Tests</p>
                    <ul className="space-y-1 text-sm text-[#18291E]">
                      {result.recommendedTestsOrObservations.map((r, idx) => (
                        <li key={idx}>· {r}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {(result.soilReportFindings || result.waterReportFindings) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#ECEFE8]">
                  {result.soilReportFindings && (
                    <div className="rounded-xl bg-[#F7F9F5] border border-[#DCE2D7] p-4 space-y-1">
                      <p className="text-xs font-semibold text-[#166534]">Soil Report Observations</p>
                      <p className="text-sm text-[#18291E]">{result.soilReportFindings}</p>
                    </div>
                  )}
                  {result.waterReportFindings && (
                    <div className="rounded-xl bg-[#F7F9F5] border border-[#DCE2D7] p-4 space-y-1">
                      <p className="text-xs font-semibold text-[#166534]">Water Report Observations</p>
                      <p className="text-sm text-[#18291E]">{result.waterReportFindings}</p>
                    </div>
                  )}
                </div>
              )}

              {result.kvkConsultationRequired && (
                <div className="rounded-xl bg-[#F2F4EF] border border-[#CED6C8] p-4 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-[#92400E] shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-[#18291E]">When to Consult Your Local KVK / Agronomist</p>
                    <p className="text-sm text-[#3B4C40]">{result.kvkGuidance}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Two-Solution Comparison */}
            <SolutionComparison
              solutionA={result.solutionA}
              solutionB={result.solutionB}
              recommendedOption={result.recommendedOption}
              recommendationReason={result.recommendationReason}
              safetyNotice={result.safetyNotice}
            />

            {/* Farmer Feedback & Follow-up Loop */}
            {savedReceipt && (
              <form
                onSubmit={handleFeedbackSubmit}
                className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-6 space-y-4"
              >
                <div className="space-y-1">
                  <h4 className="text-base font-semibold text-[#18291E]">
                    Follow-Up Feedback (Helps Verify Real Field Outcomes)
                  </h4>
                  <p className="text-xs text-[#4E5D52]">
                    Update whether a solution worked on your farm. Unverified feedback is reviewed before influencing AI benchmarks.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="fb-status" className="block text-xs font-semibold text-[#3B4C40]">
                      Treatment Status
                    </label>
                    <select
                      id="fb-status"
                      value={feedbackStatus}
                      onChange={(e) =>
                        setFeedbackStatus(
                          e.target.value as
                            | 'implemented'
                            | 'partially_implemented'
                            | 'unsuccessful'
                            | 'resolved'
                            | 'persists'
                        )
                      }
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                    >
                      <option value="implemented">Solution implemented</option>
                      <option value="partially_implemented">Solution partially implemented</option>
                      <option value="resolved">Problem resolved</option>
                      <option value="persists">Problem still exists</option>
                      <option value="unsuccessful">Solution unsuccessful</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="fb-notes" className="block text-xs font-semibold text-[#3B4C40]">
                      Crop Observation After Treatment
                    </label>
                    <input
                      id="fb-notes"
                      type="text"
                      value={feedbackNotes}
                      onChange={(e) => setFeedbackNotes(e.target.value)}
                      placeholder="e.g. New leaves turning green after 10 days"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="fb-yield" className="block text-xs font-semibold text-[#3B4C40]">
                      Yield Outcome (Optional)
                    </label>
                    <input
                      id="fb-yield"
                      type="text"
                      value={yieldObservation}
                      onChange={(e) => setYieldObservation(e.target.value)}
                      placeholder="e.g. 9 quintals/acre"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    type="submit"
                    disabled={feedbackSubmitting}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#166534] text-white text-sm font-medium hover:bg-[#14532D] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {feedbackSubmitting ? 'Saving Feedback...' : 'Submit Follow-Up Outcome'}
                  </button>
                  {feedbackSaved && (
                    <span className="text-sm font-medium text-[#166534] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Outcome recorded. Thank you.
                    </span>
                  )}
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
