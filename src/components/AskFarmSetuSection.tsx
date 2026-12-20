import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CloudSun,
  HelpCircle,
  Loader2,
  MessageSquareText,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import askAiImg from '../assets/images/ask_ai_agronomist_1797409897089.jpg';
import { INDIA_STATES_AND_UTS } from '../data/indiaLocations';
import { getUiStrings, TRANSLATIONS } from '../i18n';
import type { AskAssistantResult, SupportedLanguage } from '../types/farmsetu';
import { SolutionComparison } from './SolutionComparison';

interface AskFarmSetuSectionProps {
  language: SupportedLanguage;
}

type TopicOption = 'crop_disease' | 'pest' | 'nutrient' | 'soil_water' | 'organic' | 'general';

const TOPIC_OPTIONS: Array<{ value: TopicOption; en: string; hi: string; mr: string }> = [
  { value: 'crop_disease', en: 'Crop Disease', hi: 'फसल रोग', mr: 'पीक रोग' },
  { value: 'pest', en: 'Insect / Pest', hi: 'कीट नियंत्रण', mr: 'कीड व्यवस्थापन' },
  { value: 'nutrient', en: 'Nutrient Deficiency', hi: 'पोषक तत्व कमी', mr: 'अन्नद्रव्य कमतरता' },
  { value: 'soil_water', en: 'Soil & Water Care', hi: 'मिट्टी व पानी', mr: 'माती व पाणी' },
  { value: 'organic', en: 'Organic Practice', hi: 'जैविक खेती', mr: 'सेंद्रिय पद्धत' },
  { value: 'general', en: 'General Agronomy', hi: 'सामान्य खेती सलाह', mr: 'सामान्य शेती सल्ला' },
];

export const AskFarmSetuSection: React.FC<AskFarmSetuSectionProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const s = getUiStrings(language);
  const [topic, setTopic] = useState<TopicOption>('crop_disease');
  const [crop, setCrop] = useState('');
  const [stateName, setStateName] = useState('Maharashtra');
  const [district, setDistrict] = useState('Nagpur');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AskAssistantResult | null>(null);

  const selectedStateEntry = useMemo(
    () => INDIA_STATES_AND_UTS.find((st) => st.name === stateName) || INDIA_STATES_AND_UTS[0],
    [stateName]
  );

  const runAskAi = async (demoMode: boolean) => {
    setErrorMsg(null);
    if (!demoMode && question.trim().length < 8) {
      setErrorMsg(t.askAiErrShort);
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch('/api/ask-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.trim(),
          topic,
          crop: crop.trim(),
          district,
          state: stateName,
          language,
          demoMode,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || s.errors.askFailed);
      }
      setResult(data as AskAssistantResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : s.errors.networkRetry);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="ask-ai" className="py-12 sm:py-16 border-t border-[#E3E6DE] bg-[#F4F6F1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-2">
            <p className="text-xs font-semibold text-[#166534]">{s.nav.tools['ask-ai'].label}</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
              {t.askAiTitle}
            </h2>
            <p className="text-base text-[#4E5D52] leading-relaxed">{t.askAiSub}</p>
          </div>
          <div className="lg:col-span-5">
            <div className="h-44 sm:h-48 rounded-2xl overflow-hidden border border-[#DCE2D7] bg-[#E8EDE2]">
              <img
                src={askAiImg}
                alt="Indian agronomist discussing crop field questions with a farmer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="ask-topic" className="block text-xs font-semibold text-[#3B4C40]">
                {t.askAiTopicLabel}
              </label>
              <select
                id="ask-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value as TopicOption)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E]"
              >
                {TOPIC_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt[language]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ask-crop" className="block text-xs font-semibold text-[#3B4C40]">
                {t.askAiCropLabel}
              </label>
              <input
                id="ask-crop"
                type="text"
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                placeholder={t.askAiCropPlaceholder}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ask-state" className="block text-xs font-semibold text-[#3B4C40]">
                {t.stateLabel}
              </label>
              <select
                id="ask-state"
                value={stateName}
                onChange={(e) => {
                  const s = e.target.value;
                  setStateName(s);
                  const entry = INDIA_STATES_AND_UTS.find((x) => x.name === s);
                  if (entry?.districts[0]) setDistrict(entry.districts[0]);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E]"
              >
                {INDIA_STATES_AND_UTS.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ask-district" className="block text-xs font-semibold text-[#3B4C40]">
                {t.districtLabel}
              </label>
              <select
                id="ask-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E]"
              >
                {selectedStateEntry.districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ask-question" className="block text-xs font-semibold text-[#3B4C40]">
              {t.askAiQuestionLabel}
            </label>
            <textarea
              id="ask-question"
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={t.askAiQuestionPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E] focus:outline-none focus:ring-2 focus:ring-[#166534]"
            />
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
              onClick={() => runAskAi(false)}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquareText className="w-4 h-4" />}
              <span>{loading ? t.askAiLoadingBtn : t.askAiSubmitBtn}</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => runAskAi(true)}
              className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#CED6C8] bg-white text-sm font-medium text-[#3B4C40] hover:bg-[#F2F4EF] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#166534]" />
              <span>{t.askAiDemoBtn}</span>
            </button>
          </div>
        </div>

        {result && (
          <div className="space-y-6">
            <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#ECEFE8]">
                <div>
                  <p className="text-xs text-[#4E5D52]">
                    {result.modelUsed} ·{' '}
                    {result.analysisMode === 'demo_sample' ? 'Demonstration Sample' : 'Live FarmSetu AI'}
                    {result.latencyMs ? ` · ${(result.latencyMs / 1000).toFixed(1)}s` : ''}
                  </p>
                  <h3 className="text-xl font-bold text-[#18291E] mt-0.5">{result.cropIdentified}</h3>
                </div>
                {result.weather && (
                  <p className="text-xs text-[#3B4C40] flex items-center gap-1.5">
                    <CloudSun className="w-4 h-4 text-[#166534]" />
                    <span>{result.weather.summary}</span>
                  </p>
                )}
              </div>

              <p className="text-sm sm:text-base text-[#18291E] leading-relaxed">{result.answerSummary}</p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#166534]">Likely Causes &amp; Field Factors</p>
                  <ul className="space-y-2">
                    {result.likelyCauses.map((c, idx) => (
                      <li
                        key={idx}
                        className="rounded-xl bg-[#FAF9F5] border border-[#DCE2D7] p-3 text-sm space-y-1"
                      >
                        <p className="font-semibold text-[#18291E]">
                          {c.cause}{' '}
                          <span className="text-xs font-normal text-[#4E5D52]">({c.likelihood})</span>
                        </p>
                        <p className="text-xs text-[#4E5D52]">{c.reason}</p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl bg-[#FDF8EF] border border-[#EFE2C6] p-4 space-y-1.5">
                    <p className="text-xs font-semibold text-[#92400E] flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4" />
                      Diagnostic Uncertainty Disclosure
                    </p>
                    <p className="text-xs text-[#78350F] leading-relaxed">{result.uncertaintyDisclosure}</p>
                  </div>

                  <div className="rounded-xl bg-[#F4F6F1] border border-[#DCE2D7] p-4 space-y-1.5">
                    <p className="text-xs font-semibold text-[#166534]">Preventive Habits</p>
                    <ul className="space-y-1 text-xs text-[#3B4C40]">
                      {result.preventiveMeasures.map((m, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#166534] shrink-0 mt-0.5" />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#FAF9F5] border border-[#DCE2D7] p-3.5 text-xs text-[#3B4C40] flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#18291E]">When to Consult Your Nearest KVK</p>
                  <p className="mt-0.5">{result.kvkEscalationReason}</p>
                </div>
              </div>
            </div>

            <SolutionComparison
              solutionA={result.optionA}
              solutionB={result.optionB}
              recommendedOption="solution_a"
              recommendationReason={result.answerSummary}
              safetyNotice={result.safetyNotice}
            />
          </div>
        )}
      </div>
    </section>
  );
};
