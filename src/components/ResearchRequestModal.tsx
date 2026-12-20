import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Paperclip,
  Search,
  Send,
  X,
} from 'lucide-react';
import { INDIA_STATES_AND_UTS } from '../data/indiaLocations';
import { getUiStrings } from '../i18n';
import type {
  ResearchRequestDoc,
  SupportedLanguage,
  UploadedFilePayload,
} from '../types/farmsetu';

export interface ResearchPrefillContext {
  topic: string;
  subject: string;
  question?: string;
}

interface ResearchRequestModalProps {
  open: boolean;
  onClose: () => void;
  language: SupportedLanguage;
  defaultState: string;
  defaultDistrict: string;
  prefill: ResearchPrefillContext | null;
  onRequestSaved: (doc: ResearchRequestDoc) => void;
}

export const ResearchRequestModal: React.FC<ResearchRequestModalProps> = ({
  open,
  onClose,
  language,
  defaultState,
  defaultDistrict,
  prefill,
  onRequestSaved,
}) => {
  const s = getUiStrings(language);
  const txt = s.researchModal;

  const [farmerName, setFarmerName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [topic, setTopic] = useState('Crop Planning');
  const [subject, setSubject] = useState('');
  const [stateName, setStateName] = useState(defaultState);
  const [district, setDistrict] = useState(defaultDistrict);
  const [question, setQuestion] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [attachment, setAttachment] = useState<UploadedFilePayload | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completedDoc, setCompletedDoc] = useState<ResearchRequestDoc | null>(null);

  useEffect(() => {
    if (open) {
      setTopic(prefill?.topic || 'Crop Planning');
      setSubject(prefill?.subject || '');
      setQuestion(prefill?.question || '');
      setStateName(defaultState);
      setDistrict(defaultDistrict);
      setErrorMsg(null);
      setCompletedDoc(null);
      setConsentGiven(false);
      setAttachment(null);
    }
  }, [open, prefill, defaultState, defaultDistrict]);

  if (!open) return null;

  const activeStateObj =
    INDIA_STATES_AND_UTS.find((st) => st.name === stateName) || INDIA_STATES_AND_UTS[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg(txt.errFileSize);
      return;
    }
    const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!allowed.includes(file.type)) {
      setErrorMsg(txt.errFileType);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64Data = dataUrl.replace(/^data:[^;]+;base64,/, '');
      setAttachment({
        name: file.name,
        mimeType: file.type,
        base64Data,
        sizeBytes: file.size,
      });
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!subject.trim()) {
      setErrorMsg(txt.errSubject);
      return;
    }
    if (question.trim().length < 15) {
      setErrorMsg(txt.errQuestion);
      return;
    }
    if (!consentGiven) {
      setErrorMsg(txt.errConsent);
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch('/api/research-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerName: farmerName.trim() || undefined,
          contactInfo: contactInfo.trim() || undefined,
          topic,
          subject: subject.trim(),
          state: stateName,
          district,
          question: question.trim(),
          language,
          consentGiven: true,
          attachment: attachment || undefined,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || txt.errSubmit);
      }
      const doc = data as ResearchRequestDoc;
      setCompletedDoc(doc);
      onRequestSaved(doc);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : txt.errSubmit);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={txt.title}
    >
      <div className="bg-white border border-[#DCE2D7] rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-4 sm:px-5 py-4 border-b border-[#E3E6DE] bg-[#FAF9F5]">
          <div className="space-y-1 min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[#18291E] flex items-center gap-2">
              <Search className="w-4 h-4 text-[#166534] shrink-0" />
              <span>{txt.title}</span>
            </h2>
            <p className="text-xs text-[#4E5D52]">{txt.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={s.common.close}
            className="min-h-[36px] min-w-[36px] rounded-lg border border-[#DCE2D7] bg-white flex items-center justify-center text-[#3B4C40] hover:bg-[#EEF1EA] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {!completedDoc ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                    {txt.nameLabel}
                  </label>
                  <input
                    type="text"
                    value={farmerName}
                    onChange={(e) => setFarmerName(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                    {txt.contactLabel}
                  </label>
                  <input
                    type="text"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                    {txt.topicLabel}
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                  >
                    <option value="Crop Planning">{txt.topics.cropPlanning}</option>
                    <option value="Disease & Pest">{txt.topics.diseasePest}</option>
                    <option value="Market & Buyers">{txt.topics.marketBuyers}</option>
                    <option value="Processing & Value Addition">{txt.topics.processing}</option>
                    <option value="Protected Cultivation">{txt.topics.protected}</option>
                    <option value="Organic & Regenerative">{txt.topics.organic}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                    {txt.subjectLabel} *
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={txt.subjectPlaceholder}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                    {s.common.stateUt}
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
                    {s.common.district}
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
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                  {txt.questionLabel} *
                </label>
                <textarea
                  rows={4}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={txt.questionPlaceholder}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm resize-y"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#3B4C40] cursor-pointer border border-[#CED6C8] bg-[#FAF9F5] px-3 py-2 rounded-lg hover:bg-[#EEF1EA]">
                  <Paperclip className="w-3.5 h-3.5 text-[#166534]" />
                  <span className="truncate max-w-[220px]">
                    {attachment ? attachment.name : txt.attachLabel}
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                {attachment && (
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    className="text-xs text-[#B91C1C] hover:underline cursor-pointer"
                  >
                    {s.common.removeFile}
                  </button>
                )}
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F4F6F1] border border-[#DCE2D7] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-0.5 accent-[#166534]"
                />
                <span className="text-xs text-[#3B4C40] leading-relaxed">{txt.consentLabel}</span>
              </label>

              {errorMsg && (
                <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#B91C1C] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] px-4 rounded-lg border border-[#CED6C8] text-sm text-[#3B4C40] hover:bg-[#F2F4EF] cursor-pointer"
                >
                  {s.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[42px] px-5 rounded-lg bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{txt.submitting}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>{txt.submitBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-[#166534]">{txt.doneTitle}</p>
                    <p className="text-xs text-[#3B4C40]">
                      {completedDoc.subject} · {completedDoc.district}, {completedDoc.state}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-[#4E5D52]">{txt.refLabel}</p>
                  <p className="text-sm font-mono-tabular font-bold text-[#18291E]">
                    {completedDoc.referenceCode}
                  </p>
                </div>
              </div>

              {completedDoc.result && (
                <div className="space-y-4 text-sm text-[#3B4C40]">
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-[#18291E]">{txt.execSummary}</h3>
                    <p className="leading-relaxed">{completedDoc.result.executiveSummary}</p>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-bold text-[#18291E]">{txt.keyFindings}</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      {completedDoc.result.keyFindings.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-bold text-[#18291E]">{txt.practicalOptions}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {completedDoc.result.practicalOptions.map((opt, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-[#DCE2D7] bg-[#FAF9F5] p-3.5 space-y-1.5 text-xs"
                        >
                          <p className="font-bold text-[#166534] text-sm">{opt.title}</p>
                          <p>{opt.approach}</p>
                          <p className="font-mono-tabular font-semibold text-[#18291E]">
                            {txt.estCost} {opt.estimatedCostInr}
                          </p>
                          <p>
                            <strong>{txt.suitability}</strong> {opt.suitability}
                          </p>
                          <p className="text-[#92400E]">
                            <strong>{txt.risks}</strong> {opt.risks}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E3E6DE]">
                    <div>
                      <h4 className="font-bold text-[#18291E] text-xs mb-1">{txt.economics}</h4>
                      <p className="text-xs leading-relaxed">
                        {completedDoc.result.economicsAndAssumptions}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-bold text-[#18291E] text-xs mb-1">{txt.dataGaps}</h4>
                      <p className="text-xs leading-relaxed">
                        {completedDoc.result.dataGapsAndUncertainties}
                      </p>
                    </div>
                  </div>

                  {completedDoc.result.references.length > 0 && (
                    <div className="pt-2 border-t border-[#E3E6DE] space-y-1.5">
                      <h4 className="font-bold text-[#18291E] text-xs flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-[#166534]" />
                        <span>{txt.references}</span>
                      </h4>
                      <ul className="space-y-1 text-xs">
                        {completedDoc.result.references.map((ref, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span>
                              {ref.title} — <span className="text-[#4E5D52]">{ref.source}</span>
                            </span>
                            {ref.url && /^https?:\/\//i.test(ref.url) && (
                              <a
                                href={ref.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#166534] inline-flex items-center gap-0.5 hover:underline"
                              >
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <p className="text-[11px] text-[#4E5D52] bg-[#FAF9F5] border border-[#DCE2D7] rounded-lg p-3">
                {txt.disclaimer}
              </p>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[40px] px-5 rounded-lg bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] cursor-pointer"
                >
                  {s.common.done}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
