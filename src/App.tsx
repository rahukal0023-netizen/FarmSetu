import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { ArrowRight, Globe2 } from 'lucide-react';
import { AboutAndPrivacySection } from './components/AboutAndPrivacySection';
import { DiscoverNextCropSection } from './components/DiscoverNextCropSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FarmerDiagnosisSection } from './components/FarmerDiagnosisSection';
import { LocalInsightsMapSection } from './components/LocalInsightsMapSection';
import { ResearchCollaborationSection } from './components/ResearchCollaborationSection';
import { SmartFarmingIdeasSection } from './components/SmartFarmingIdeasSection';
import { SoilWaterAnalyserSection } from './components/SoilWaterAnalyserSection';
import { TopNav } from './components/TopNav';
import { AVAILABLE_LANGUAGES, TRANSLATIONS } from './i18n/translations';
import { fetchAnonymisedInsights, testConnection } from './lib/firebase';
import type {
  AIProviderInfo,
  ResearchInsightDoc,
  SavedConsultationReceipt,
  SupportedLanguage,
} from './types/farmsetu';

const AdminPortal = React.lazy(() =>
  import('./components/admin/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);

const RECEIPTS_STORAGE_KEY = 'farmsetu_saved_receipts_v1';

function isAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.toLowerCase();
  return p === '/admin' || p.startsWith('/admin/');
}

export default function App() {
  const [adminRoute, setAdminRoute] = useState<boolean>(isAdminPath);
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [activeSection, setActiveSection] = useState('welcome');
  const [insights, setInsights] = useState<ResearchInsightDoc[]>([]);
  const [providers, setProviders] = useState<AIProviderInfo[]>([]);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  const [savedReceipts, setSavedReceipts] = useState<SavedConsultationReceipt[]>(() => {
    try {
      const raw = localStorage.getItem(RECEIPTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedConsultationReceipt[]) : [];
    } catch {
      return [];
    }
  });

  const t = TRANSLATIONS[language];

  const loadInsights = useCallback(async () => {
    try {
      const list = await fetchAnonymisedInsights(80);
      setInsights(list);
    } catch {
      // Quiet fallback when rules/network unavailable
    }
  }, []);

  useEffect(() => {
    const onPopState = () => setAdminRoute(isAdminPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (adminRoute) return;
    testConnection();
    loadInsights();

    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => {
        setGeminiConfigured(Boolean(data?.geminiConfigured));
        if (Array.isArray(data?.providers)) setProviders(data.providers);
      })
      .catch(() => {
        setGeminiConfigured(false);
      });
  }, [adminRoute, loadInsights]);

  if (adminRoute) {
    return (
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#FAF9F5] flex items-center justify-center text-sm text-[#3B4C40]">
              Loading FarmSetu Admin Portal...
            </div>
          }
        >
          <AdminPortal />
        </Suspense>
      </ErrorBoundary>
    );
  }

  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleConsultationSaved = (receipt: SavedConsultationReceipt) => {
    setSavedReceipts((prev) => {
      const updated = [receipt, ...prev.filter((r) => r.recordId !== receipt.recordId)].slice(0, 15);
      try {
        localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
      return updated;
    });
  };

  const handleReceiptWithdrawn = (recordId: string) => {
    setSavedReceipts((prev) => {
      const updated = prev.map((r) =>
        r.recordId === recordId ? { ...r, consentResearchSharing: false } : r
      );
      try {
        localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });
    loadInsights();
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#18291E] pb-16 lg:pb-0">
        <TopNav language={language} activeSection={activeSection} onNavigate={handleNavigate} />

        <main className="flex-1">
          {/* 1. Welcome to FarmSetu (Hero + Prominent Language Toolbar + 4-Column Capability Strip) */}
          <section id="welcome" className="py-8 sm:py-12 lg:py-14">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
              {/* Language & All-India Free Notice Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E3E6DE]">
                <p className="text-xs sm:text-sm font-medium text-[#3B4C40]">{t.noLoginNotice}</p>

                <div className="flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-[#166534] shrink-0" />
                  <div className="inline-flex p-1 rounded-xl bg-[#ECEFE8]" role="group" aria-label={t.languageLabel}>
                    {AVAILABLE_LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => setLanguage(lang.code)}
                        className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          language === lang.code
                            ? 'bg-[#166534] text-white'
                            : 'text-[#3B4C40] hover:text-[#18291E]'
                        }`}
                      >
                        {lang.nativeLabel}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {geminiConfigured === false && (
                <div className="rounded-xl bg-[#FEF3C7] border border-[#FCD34D] p-3.5 text-xs sm:text-sm text-[#92400E]">
                  <strong>Server AI Setup Notice:</strong> Add <code>GEMINI_API_KEY</code> in AI Studio{' '}
                  <strong>Settings &gt; Secrets</strong> to activate live multimodal image &amp; PDF analysis. All modules also include labelled Sample Demonstration buttons right now.
                </div>
              )}

              {/* 2-Column Hero Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-[#166534]">{t.tagline}</p>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#18291E] leading-[1.12] text-balance">
                      {t.heroHeadline}
                    </h1>
                    <p className="text-base sm:text-lg text-[#4E5D52] leading-relaxed max-w-xl">
                      {t.heroSubhead}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleNavigate('diagnose')}
                      className="min-h-[48px] px-6 py-3 rounded-xl bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <span>{t.primaryCta}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate('reports')}
                      className="min-h-[48px] px-5 py-3 rounded-xl border border-[#CED6C8] bg-white text-[#18291E] text-sm font-medium hover:bg-[#F2F4EF] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {t.secondaryCta}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="h-full min-h-[260px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-[#DCE2D7] bg-[#E8EDE2] relative">
                    <img
                      src="/src/assets/images/hero_indian_farming_1797398212368.jpg"
                      alt="Indian farmers inspecting healthy cotton and pulse crop rows at sunrise"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex items-end p-5 sm:p-6">
                      <p className="text-xs sm:text-sm text-white/95 leading-snug max-w-md">
                        {t.allIndiaBadge}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-Column Factual Capability Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 space-y-1">
                  <p className="text-xs font-semibold text-[#166534]">Two Practical Solutions</p>
                  <p className="text-sm font-semibold text-[#18291E]">Immediate + Scientific</p>
                  <p className="text-xs text-[#4E5D52]">Every case includes low-cost farm action and lab-guided options with INR costs.</p>
                </div>
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 space-y-1">
                  <p className="text-xs font-semibold text-[#166534]">Soil &amp; Water Precision</p>
                  <p className="text-sm font-semibold text-[#18291E]">ICAR Reference Norms</p>
                  <p className="text-xs text-[#4E5D52]">Extracts PDF/photo lab values without ever guessing untested parameters.</p>
                </div>
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 space-y-1">
                  <p className="text-xs font-semibold text-[#166534]">Safety &amp; Uncertainty</p>
                  <p className="text-sm font-semibold text-[#18291E]">KVK Escalation Rules</p>
                  <p className="text-xs text-[#4E5D52]">No fabricated pesticide doses; flags when KVK verification is essential.</p>
                </div>
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 space-y-1">
                  <p className="text-xs font-semibold text-[#166534]">Ethical Open Research</p>
                  <p className="text-sm font-semibold text-[#18291E]">Opt-In Anonymised R&amp;D</p>
                  <p className="text-xs text-[#4E5D52]">District trends support ICAR &amp; universities only with explicit farmer consent.</p>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Diagnose My Crop */}
          <FarmerDiagnosisSection
            language={language}
            onConsultationSaved={handleConsultationSaved}
            onInsightsUpdated={loadInsights}
          />

          {/* 3 & 4. Analyse Soil & Water Reports */}
          <SoilWaterAnalyserSection
            language={language}
            onConsultationSaved={handleConsultationSaved}
          />

          {/* 5. Discover Your Next Crop */}
          <DiscoverNextCropSection language={language} />

          {/* 6. Smart Farming Ideas */}
          <SmartFarmingIdeasSection language={language} />

          {/* 7. Local Agricultural Insights (OpenStreetMap + Open-Meteo Weather) */}
          <LocalInsightsMapSection language={language} insights={insights} />

          {/* 8. Agricultural Research & Collaboration */}
          <ResearchCollaborationSection
            language={language}
            insights={insights}
            providers={providers}
          />

          {/* 9. About FarmSetu & Privacy Control */}
          <AboutAndPrivacySection
            language={language}
            savedReceipts={savedReceipts}
            onReceiptWithdrawn={handleReceiptWithdrawn}
          />
        </main>

        {/* Public Footer (Zero administrative links or info exposed to ordinary visitors) */}
        <footer className="border-t border-[#DCE2D7] bg-white py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#4E5D52]">
            <div className="space-y-1">
              <p className="font-semibold text-[#18291E]">FarmSetu · {t.tagline}</p>
              <p>{t.footerSubtext}</p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handleNavigate('diagnose')}
                className="hover:text-[#166534] cursor-pointer"
              >
                {t.navDiagnose}
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('reports')}
                className="hover:text-[#166534] cursor-pointer"
              >
                {t.navReports}
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('discover')}
                className="hover:text-[#166534] cursor-pointer"
              >
                {t.navCrops}
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('research')}
                className="hover:text-[#166534] cursor-pointer"
              >
                {t.navResearch}
              </button>
            </div>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}
