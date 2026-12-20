import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Camera,
  CheckCircle2,
  CloudSun,
  FileText,
  FlaskConical,
  HelpCircle,
  Loader2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import cropSampleImg from '../assets/images/crop_diagnosis_sample_1797398212167.jpg';
import { INDIA_STATES_AND_UTS } from '../data/indiaLocations';
import { getUiStrings, TRANSLATIONS } from '../i18n';
import { saveConsultationDualLayer, submitFarmerFeedback } from '../lib/firebase';
import {
  MAX_CROP_IMAGES,
  processCropImageFile,
  readReportDocumentFile,
} from '../lib/imageProcessor';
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

type ProgressStage = 'idle' | 'preparing' | 'sending' | 'examining' | 'preparing_solutions' | 'completed';

const CLIENT_REQUEST_TIMEOUT_MS = 50_000;

function formatKb(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const FarmerDiagnosisSection: React.FC<FarmerDiagnosisSectionProps> = ({
  language,
  onConsultationSaved,
  onInsightsUpdated,
}) => {
  const t = TRANSLATIONS[language];

  const [farmerName, setFarmerName] = useState('');
  const [stateName, setStateName] = useState('Maharashtra');
  const [district, setDistrict] = useState('Nagpur');
  const [customDistrict, setCustomDistrict] = useState('');
  const [taluka, setTaluka] = useState('');
  const [village, setVillage] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [cropImages, setCropImages] = useState<UploadedFilePayload[]>([]);
  const [soilReport, setSoilReport] = useState<UploadedFilePayload | undefined>();
  const [waterReport, setWaterReport] = useState<UploadedFilePayload | undefined>();
  const [consentResearch, setConsentResearch] = useState(false);

  const [preparingPhotos, setPreparingPhotos] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progressStage, setProgressStage] = useState<ProgressStage>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(false);
  const [apiSetupNeeded, setApiSetupNeeded] = useState(false);
  const [lastDemoMode, setLastDemoMode] = useState(false);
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

  const activeAbortRef = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      activeAbortRef.current?.abort();
    };
  }, []);

  const selectedStateEntry = useMemo(
    () => INDIA_STATES_AND_UTS.find((s) => s.name === stateName) || INDIA_STATES_AND_UTS[0],
    [stateName]
  );

  const resolvedDistrict = district === '__other__' ? customDistrict.trim() : district;

  const handleStateChange = (newState: string) => {
    setStateName(newState);
    const entry = INDIA_STATES_AND_UTS.find((s) => s.name === newState);
    if (entry && entry.districts.length > 0) {
      setDistrict(entry.districts[0]);
      setCustomDistrict('');
    }
  };

  const handleCropPhotosChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setCanRetry(false);
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = '';
    if (selectedFiles.length === 0) return;

    const remainingSlots = MAX_CROP_IMAGES - cropImages.length;
    if (remainingSlots <= 0) {
      setErrorMsg(t.errMaxImagesReached);
      return;
    }

    if (selectedFiles.length > remainingSlots) {
      setErrorMsg(t.errMaxImagesReached);
    }

    const toProcess = selectedFiles.slice(0, remainingSlots);
    setPreparingPhotos(true);
    try {
      const processed: UploadedFilePayload[] = [];
      for (const f of toProcess) {
        const item = await processCropImageFile(f, {
          unsupported: t.errUnsupportedImage,
          tooLarge: t.errImageTooLarge,
        });
        processed.push(item);
      }
      setCropImages((prev) => [...prev, ...processed].slice(0, MAX_CROP_IMAGES));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.errUnsupportedImage);
    } finally {
      setPreparingPhotos(false);
    }
  };

  const handleReportChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'soil' | 'water'
  ) => {
    setErrorMsg(null);
    setCanRetry(false);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPreparingPhotos(true);
    try {
      const loaded = await readReportDocumentFile(file);
      if (kind === 'soil') setSoilReport(loaded);
      else setWaterReport(loaded);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : getUiStrings(language).errors.readReportFailed);
    } finally {
      setPreparingPhotos(false);
    }
  };

  const handleLoadSamplePhoto = async () => {
    setErrorMsg(null);
    setCanRetry(false);
    setPreparingPhotos(true);
    try {
      const resp = await fetch(cropSampleImg);
      if (!resp.ok) throw new Error('Sample photo fetch failed');
      const blob = await resp.blob();
      const file = new File([blob], 'sample_cotton_leaves.jpg', { type: 'image/jpeg' });
      const loaded = await processCropImageFile(file);
      setCropImages([loaded]);
      if (!problemDescription.trim()) {
        setProblemDescription(
          language === 'mr'
            ? 'माझ्या कापसाची पाने पिवळी पडली आहेत, त्यावर लहान ठिपके आहेत आणि वाढ खुंटली आहे.'
            : language === 'hi'
            ? 'मेरी कपास की पत्तियां पीली पड़ रही हैं, छोटे धब्बे हैं और पौधों की बढ़वार धीमी है।'
            : 'My cotton plants have yellow leaves with small spots and growth is slow.'
        );
      }
    } catch {
      setErrorMsg(getUiStrings(language).errors.samplePhotoFailed);
    } finally {
      setPreparingPhotos(false);
    }
  };

  const handleCancelActiveRequest = () => {
    if (activeAbortRef.current) {
      activeAbortRef.current.abort('USER_CANCELLED');
      activeAbortRef.current = null;
    }
    setLoading(false);
    setProgressStage('idle');
    setErrorMsg(getUiStrings(language).errors.analysisCancelled);
    setCanRetry(true);
  };

  const executeSingleDiagnosisAttempt = async (
    payloadBody: string,
    signal: AbortSignal
  ): Promise<CropDiagnosisResult> => {
    const resp = await fetch('/api/diagnose?stream=1', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: payloadBody,
      signal,
    });

    const contentType = resp.headers.get('content-type') || '';

    // Non-streaming JSON response (e.g. validation / API key / rate limit error before stream starts)
    if (!contentType.includes('text/event-stream')) {
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        const err = new Error(data?.error || `Server error (HTTP ${resp.status}).`) as Error & {
          code?: string;
          transient?: boolean;
          status?: number;
        };
        err.code = data?.code;
        err.transient = Boolean(data?.transient || resp.status === 429 || resp.status >= 502);
        err.status = resp.status;
        throw err;
      }
      return data as CropDiagnosisResult;
    }

    // Parse SSE stream progressively
    const reader = resp.body?.getReader();
    if (!reader) {
      throw new Error(getUiStrings(language).errors.streamUnavailable);
    }

    const decoder = new TextDecoder();
    let buffer = '';
    let finalResult: CropDiagnosisResult | null = null;
    let streamError: (Error & { code?: string; transient?: boolean }) | null = null;

    const processEventBlock = (block: string) => {
      const lines = block.split('\n');
      let eventName = 'message';
      const dataLines: string[] = [];
      for (const line of lines) {
        if (line.startsWith('event:')) eventName = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
      }
      if (dataLines.length === 0) return;
      const jsonStr = dataLines.join('\n');
      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(jsonStr) as Record<string, unknown>;
      } catch {
        return;
      }

      if (eventName === 'progress') {
        const st = parsed.stage;
        if (st === 'examining' || st === 'preparing_solutions' || st === 'completed') {
          setProgressStage(st);
        }
      } else if (eventName === 'result') {
        finalResult = parsed as unknown as CropDiagnosisResult;
      } else if (eventName === 'error') {
        const err = new Error(String(parsed.error || 'Diagnosis failed.')) as Error & {
          code?: string;
          transient?: boolean;
        };
        err.code = typeof parsed.code === 'string' ? parsed.code : undefined;
        err.transient = Boolean(parsed.transient);
        streamError = err;
      }
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');
      buffer = parts.pop() || '';
      for (const part of parts) {
        if (part.trim()) processEventBlock(part);
      }
    }
    if (buffer.trim()) {
      processEventBlock(buffer);
    }

    if (streamError) throw streamError;
    if (!finalResult) {
      const err = new Error('Connection closed before diagnosis completed.') as Error & {
        code?: string;
        transient?: boolean;
      };
      err.code = 'INVALID_AI_RESPONSE';
      err.transient = true;
      throw err;
    }
    return finalResult;
  };

  const runDiagnosis = async (demoMode: boolean) => {
    if (loading || preparingPhotos) return;

    setErrorMsg(null);
    setCanRetry(false);
    setApiSetupNeeded(false);
    setSaveNotice(null);
    setFeedbackSaved(false);
    setLastDemoMode(demoMode);

    if (!resolvedDistrict || !stateName.trim()) {
      setErrorMsg(t.errMissingLocation);
      return;
    }

    if (!demoMode && !problemDescription.trim() && cropImages.length === 0 && !soilReport && !waterReport) {
      setErrorMsg(t.errMissingInput);
      return;
    }

    // Cancel any leftover request before starting
    activeAbortRef.current?.abort();
    const abortCtrl = new AbortController();
    activeAbortRef.current = abortCtrl;

    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      abortCtrl.abort('TIMEOUT');
    }, CLIENT_REQUEST_TIMEOUT_MS);

    setLoading(true);
    setProgressStage('preparing');

    try {
      const payloadBody = JSON.stringify({
        farmerName: farmerName.trim() || undefined,
        village: village.trim() || undefined,
        taluka: taluka.trim() || undefined,
        district: resolvedDistrict,
        state: stateName.trim(),
        pinCode: pinCode.trim() || undefined,
        language,
        problemDescription: problemDescription.trim(),
        cropImages: cropImages.slice(0, MAX_CROP_IMAGES).map((img) => ({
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
      });

      setProgressStage('sending');

      // Maximum 2 retries with backoff ONLY for transient errors
      let diag: CropDiagnosisResult | null = null;
      const maxAttempts = demoMode ? 1 : 3;
      let lastErr: unknown = null;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          diag = await executeSingleDiagnosisAttempt(payloadBody, abortCtrl.signal);
          break;
        } catch (err) {
          lastErr = err;
          if (abortCtrl.signal.aborted) {
            throw err;
          }
          const typed = err as Error & { transient?: boolean; code?: string };
          const isNetwork = err instanceof TypeError && err.message.toLowerCase().includes('fetch');
          const shouldRetry = (typed.transient || isNetwork) && attempt < maxAttempts;
          if (!shouldRetry) {
            throw err;
          }
          setProgressStage('sending');
          await new Promise((r) => setTimeout(r, 1200 * attempt));
        }
      }

      if (!diag || !diag.identifiedCrop || !diag.solutionA?.title || !diag.solutionB?.title) {
        throw new Error(getUiStrings(language).errors.incompleteDiagnosis);
      }

      setProgressStage('completed');
      setResult(diag);

      // Smoothly bring result into view on mobile/desktop
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);

      try {
        const consultationType =
          soilReport || waterReport ? 'combined' : 'crop_diagnosis';
        const receipt = await saveConsultationDualLayer({
          farmerName,
          village,
          taluka,
          district: resolvedDistrict,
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
            ? `Saved privately (Receipt ${receipt.receiptCode}) and contributed anonymised insights (no name, village, taluka, or PIN).`
            : `Saved privately to your device receipt (${receipt.receiptCode}). Not shared with research dataset.`
        );
      } catch (dbErr) {
        console.warn('Could not save consultation receipt to Firestore:', dbErr);
        setSaveNotice('Analysis complete. Cloud receipt storage could not be reached right now.');
      }
    } catch (err) {
      const reason = abortCtrl.signal.reason;
      if (reason === 'USER_CANCELLED') {
        return;
      }
      const typed = err as Error & { code?: string };
      if (typed.code === 'API_NOT_CONFIGURED' || typed.code === 'INVALID_API_KEY') {
        setApiSetupNeeded(true);
      }

      if (timedOut || reason === 'TIMEOUT') {
        setErrorMsg(t.errTimeout);
        setCanRetry(true);
      } else if (err instanceof TypeError && err.message.toLowerCase().includes('fetch')) {
        setErrorMsg(t.errNetworkFailure);
        setCanRetry(true);
      } else {
        setErrorMsg(err instanceof Error ? err.message : getUiStrings(language).errors.analysisFailed);
        setCanRetry(typed.code !== 'API_NOT_CONFIGURED' && typed.code !== 'INVALID_API_KEY');
      }
      setProgressStage('idle');
    } finally {
      window.clearTimeout(timeoutId);
      activeAbortRef.current = null;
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
      setErrorMsg(err instanceof Error ? err.message : getUiStrings(language).errors.feedbackSaveFailed);
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  const progressSteps: Array<{ key: ProgressStage; label: string }> = [
    { key: 'preparing', label: t.progressStep1 },
    { key: 'sending', label: t.progressStep2 },
    { key: 'examining', label: t.progressStep3 },
    { key: 'preparing_solutions', label: t.progressStep4 },
    { key: 'completed', label: t.progressStep5 },
  ];
  const activeStepIdx = progressSteps.findIndex((s) => s.key === progressStage);

  return (
    <section id="diagnose" className="py-12 sm:py-16 border-t border-[#E3E6DE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold text-[#166534]">{getUiStrings(language).nav.tools.diagnose.label}</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
            {t.diagnoseSectionTitle}
          </h2>
          <p className="text-base text-[#4E5D52] leading-relaxed">{t.diagnoseSectionSub}</p>
        </div>

        {/* Input Form Card */}
        <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-8 space-y-6">
          {/* Manual Location (All 28 States + 8 UTs, District, Taluka, Village, PIN) */}
          <div className="space-y-3">
            <p className="text-xs text-[#4E5D52]">{t.manualLocationHint}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="farmer-state" className="block text-xs font-semibold text-[#3B4C40]">
                  {t.stateLabel}
                </label>
                <select
                  id="farmer-state"
                  value={stateName}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E] focus:outline-none focus:ring-2 focus:ring-[#166534]"
                >
                  {INDIA_STATES_AND_UTS.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name} ({s.type === 'Union Territory' ? 'UT' : 'State'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="farmer-district" className="block text-xs font-semibold text-[#3B4C40]">
                  {t.districtLabel}
                </label>
                <select
                  id="farmer-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E] focus:outline-none focus:ring-2 focus:ring-[#166534]"
                >
                  {selectedStateEntry.districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                  <option value="__other__">Other / Enter district manually</option>
                </select>
                {district === '__other__' && (
                  <input
                    type="text"
                    value={customDistrict}
                    onChange={(e) => setCustomDistrict(e.target.value)}
                    placeholder={t.districtPlaceholder}
                    className="mt-2 w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E]"
                  />
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="farmer-taluka" className="block text-xs font-semibold text-[#3B4C40]">
                  {t.talukaLabel}
                </label>
                <input
                  id="farmer-taluka"
                  type="text"
                  value={taluka}
                  onChange={(e) => setTaluka(e.target.value)}
                  placeholder={t.talukaPlaceholder}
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
                  placeholder={t.villagePlaceholder}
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
            </div>
          </div>

          {/* 3 Large Farmer-Friendly Upload Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-dashed border-[#9DB2A2] bg-[#F7F9F5] p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#18291E] flex items-center gap-2">
                  <Camera className="w-4 h-4 text-[#166534] shrink-0" />
                  {t.uploadPhotosTitle}
                </p>
                <p className="text-xs text-[#4E5D52]">{t.uploadPhotosSub}</p>
              </div>

              {preparingPhotos && (
                <div className="rounded-lg bg-white border border-[#DCE2D7] px-3 py-2 flex items-center gap-2 text-xs text-[#166534]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  <span>{t.preparingPhotosMsg}</span>
                </div>
              )}

              {cropImages.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {cropImages.map((img, idx) => (
                    <div key={idx} className="relative rounded-lg overflow-hidden border border-[#DCE2D7] bg-white">
                      {img.previewUrl ? (
                        <img
                          src={img.previewUrl}
                          alt={`Uploaded crop sample ${idx + 1}`}
                          className="w-full h-24 object-cover"
                        />
                      ) : (
                        <div className="h-24 flex items-center justify-center text-xs p-2">{img.name}</div>
                      )}
                      <div className="px-2 py-1 bg-[#FAF9F5] border-t border-[#ECEFE8] text-[10px] font-mono-tabular text-[#4E5D52] flex items-center justify-between gap-1">
                        <span className="truncate">{img.name}</span>
                        <span className="shrink-0 text-[#166534]">{formatKb(img.sizeBytes)}</span>
                      </div>
                      <button
                        type="button"
                        disabled={loading}
                        aria-label={`Remove ${img.name}`}
                        onClick={() => setCropImages((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-black cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label
                  className={`min-h-[46px] px-4 py-2.5 rounded-xl bg-[#166534] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                    cropImages.length >= MAX_CROP_IMAGES || loading || preparingPhotos
                      ? 'opacity-60 pointer-events-none'
                      : 'cursor-pointer hover:bg-[#14532D]'
                  }`}
                >
                  <Upload className="w-4 h-4 shrink-0" />
                  <span className="text-center leading-snug">
                    {cropImages.length > 0
                      ? `${t.selectCropPhotosBtn} (${cropImages.length}/${MAX_CROP_IMAGES})`
                      : t.selectCropPhotosBtn}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    multiple
                    disabled={cropImages.length >= MAX_CROP_IMAGES || loading || preparingPhotos}
                    onChange={handleCropPhotosChange}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  disabled={loading || preparingPhotos}
                  onClick={handleLoadSamplePhoto}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#CED6C8] bg-white text-xs font-medium text-[#3B4C40] hover:bg-[#F2F4EF] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {t.loadSamplePhoto}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-dashed border-[#9DB2A2] bg-[#F7F9F5] p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#18291E] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#166534] shrink-0" />
                  {t.uploadSoilTitle}
                </p>
                <p className="text-xs text-[#4E5D52]">PDF, JPG or PNG (max 10 MB)</p>
              </div>

              {soilReport && (
                <div className="rounded-lg bg-white border border-[#DCE2D7] p-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#18291E] truncate">
                    {soilReport.name} ({formatKb(soilReport.sizeBytes)})
                  </span>
                  <button
                    type="button"
                    disabled={loading}
                    aria-label="Remove soil report"
                    onClick={() => setSoilReport(undefined)}
                    className="text-stone-500 hover:text-red-700 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              <label className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#166534] bg-white text-[#166534] text-sm font-medium flex items-center justify-center gap-2 cursor-pointer hover:bg-[#F2F4EF] transition-colors">
                <Upload className="w-4 h-4 shrink-0" />
                <span className="text-center leading-snug">{t.uploadSoilBtn}</span>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
                  disabled={loading || preparingPhotos}
                  onChange={(e) => handleReportChange(e, 'soil')}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="rounded-2xl border border-dashed border-[#9DB2A2] bg-[#F7F9F5] p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#18291E] flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-[#166534] shrink-0" />
                  {t.uploadWaterTitle}
                </p>
                <p className="text-xs text-[#4E5D52]">PDF, JPG or PNG (max 10 MB)</p>
              </div>

              {waterReport && (
                <div className="rounded-lg bg-white border border-[#DCE2D7] p-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#18291E] truncate">
                    {waterReport.name} ({formatKb(waterReport.sizeBytes)})
                  </span>
                  <button
                    type="button"
                    disabled={loading}
                    aria-label="Remove water report"
                    onClick={() => setWaterReport(undefined)}
                    className="text-stone-500 hover:text-red-700 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              <label className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#166534] bg-white text-[#166534] text-sm font-medium flex items-center justify-center gap-2 cursor-pointer hover:bg-[#F2F4EF] transition-colors">
                <Upload className="w-4 h-4 shrink-0" />
                <span className="text-center leading-snug">{t.uploadWaterBtn}</span>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
                  disabled={loading || preparingPhotos}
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

          {/* Live Streaming Progress Indicator */}
          {loading && progressStage !== 'idle' && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-[#166534]">
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>{progressSteps[Math.max(0, activeStepIdx)]?.label || t.analyzingButton}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCancelActiveRequest}
                  className="text-xs font-semibold text-[#991B1B] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  {t.cancelAnalysisBtn}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {progressSteps.map((step, idx) => {
                  const done = idx < activeStepIdx || progressStage === 'completed';
                  const current = idx === activeStepIdx && progressStage !== 'completed';
                  return (
                    <div
                      key={step.key}
                      className={`text-xs px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 ${
                        done
                          ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534] font-medium'
                          : current
                          ? 'bg-white border-[#166534] text-[#18291E] font-semibold'
                          : 'bg-white/60 border-[#E3E6DE] text-[#6B7280]'
                      }`}
                    >
                      <span className="font-mono-tabular">{idx + 1}.</span>
                      <span className="truncate">{step.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Actionable Error Message with Retry Analysis (Preserves uploaded images) */}
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-4 flex items-start gap-3 text-sm text-[#991B1B]"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-2.5 flex-1">
                <p className="font-medium leading-relaxed">{errorMsg}</p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {canRetry && (
                    <button
                      type="button"
                      disabled={loading || preparingPhotos}
                      onClick={() => runDiagnosis(lastDemoMode)}
                      className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#166534] text-white text-xs font-semibold hover:bg-[#14532D] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t.retryAnalysisBtn}</span>
                    </button>
                  )}
                  {apiSetupNeeded && (
                    <button
                      type="button"
                      onClick={() => runDiagnosis(true)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#991B1B] text-white text-xs font-medium hover:bg-[#7F1D1D] transition-colors cursor-pointer"
                    >
                      {t.demoModeButton}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              disabled={loading || preparingPhotos}
              onClick={() => runDiagnosis(false)}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{loading ? t.analyzingButton : t.analyzeButton}</span>
            </button>

            <button
              type="button"
              disabled={loading || preparingPhotos}
              onClick={() => runDiagnosis(true)}
              className="min-h-[48px] px-5 py-3 rounded-xl border border-[#CED6C8] bg-white text-[#3B4C40] text-sm font-medium hover:bg-[#F2F4EF] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {t.demoModeButton}
            </button>
          </div>
        </div>

        {/* Diagnosis Output */}
        {result && (
          <div ref={resultRef} className="space-y-6">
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

            <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-8 space-y-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-[#ECEFE8]">
                <div className="space-y-1">
                  <p className="text-xs text-[#4E5D52]">
                    {result.modelUsed} · Confidence: {result.confidenceLevel.replace(/_/g, ' ')}
                    {result.latencyMs ? ` · ${(result.latencyMs / 1000).toFixed(1)}s` : ''}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#18291E]">
                    {result.crop_name || result.identifiedCrop}
                  </h3>
                  <p className="text-sm text-[#3B4C40]">{result.primaryIssueShort}</p>
                </div>

                {result.weather && (
                  <div className="rounded-xl bg-[#F7F9F5] border border-[#DCE2D7] px-4 py-3 text-xs text-[#3B4C40] flex items-start gap-2.5 shrink-0">
                    <CloudSun className="w-4 h-4 text-[#166534] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-[#18291E]">
                        {result.weather.district}, {result.weather.state}
                      </p>
                      <p className="font-mono-tabular mt-0.5">{result.weather.summary}</p>
                    </div>
                  </div>
                )}
              </div>

              {result.summary && (
                <div className="rounded-xl bg-[#F4F6F1] border border-[#DCE2D7] p-4 space-y-1">
                  <p className="text-xs font-semibold text-[#166534]">{t.diagnosisSummaryTitle}</p>
                  <p className="text-sm text-[#18291E] leading-relaxed">{result.summary}</p>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-[#18291E]">Visible Symptoms Observed</h4>
                    <ul className="space-y-1.5 text-sm text-[#3B4C40]">
                      {(result.image_observations?.length ? result.image_observations : result.visibleSymptoms).map(
                        (s, idx) => (
                          <li key={idx}>· {s}</li>
                        )
                      )}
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

                <div className="space-y-4">
                  <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-4 space-y-1.5">
                    <h4 className="text-xs font-semibold text-[#92400E] flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 shrink-0" />
                      Scientific Uncertainty Disclosure
                    </h4>
                    <p className="text-sm text-[#78350F] leading-relaxed">{result.uncertaintyExplanation}</p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-[#18291E]">Missing Information &amp; Field Checks Needed</h4>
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

              {result.references && result.references.length > 0 && (
                <div className="pt-3 border-t border-[#ECEFE8] space-y-1.5 text-xs text-[#4E5D52]">
                  <p className="font-semibold text-[#18291E] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#166534]" />
                    {t.referencesTitle}
                  </p>
                  <ul className="space-y-0.5">
                    {result.references.map((ref, idx) => (
                      <li key={idx}>· {ref}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <SolutionComparison
              solutionA={result.solutionA}
              solutionB={result.solutionB}
              recommendedOption={result.recommendedOption}
              recommendationReason={result.recommendationReason}
              safetyNotice={result.safetyNotice}
            />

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
                      Yield Outcome (Optional, Quintals/Acre)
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
