import React, { Suspense, useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  FlaskConical,
  Leaf,
  MessageSquareText,
  Stethoscope,
} from 'lucide-react';
import heroFarmingImg from './assets/images/hero_indian_farming_1797398212368.jpg';
import { AboutAndPrivacySection } from './components/AboutAndPrivacySection';
import { AskFarmSetuSection } from './components/AskFarmSetuSection';
import { CropGuidanceSection } from './components/CropGuidanceSection';
import { DiscoverNextCropSection } from './components/DiscoverNextCropSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FarmerDiagnosisSection } from './components/FarmerDiagnosisSection';
import { FarmingBlogsSection } from './components/FarmingBlogsSection';
import { FarmingCalculatorsSection } from './components/FarmingCalculatorsSection';
import { LocalInsightsMapSection } from './components/LocalInsightsMapSection';
import { OrganicFarmingSection } from './components/OrganicFarmingSection';
import { SoilWaterAnalyserSection } from './components/SoilWaterAnalyserSection';
import { TopNav } from './components/TopNav';
import { TRANSLATIONS } from './i18n/translations';
import { testConnection } from './lib/firebase';
import type { SavedConsultationReceipt, SupportedLanguage } from './types/farmsetu';

const AdminPortal = React.lazy(() =>
  import('./components/admin/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);

const RECEIPTS_STORAGE_KEY = 'farmsetu_saved_receipts_v1';
const LANGUAGE_STORAGE_KEY = 'farmsetu_lang_v1';

function isAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.toLowerCase();
  return p === '/admin' || p.startsWith('/admin/');
}

function readStoredLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const raw = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (raw === 'en' || raw === 'hi' || raw === 'mr') return raw;
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

const HERO_PILLAR_COPY: Record<
  SupportedLanguage,
  Array<{ label: string; title: string; desc: string; target: string }>
> = {
  en: [
    {
      label: 'AI Plant Doctor',
      title: '2 Practical Solutions',
      desc: 'Low-cost farm remedy + scientific lab-guided option with transparent INR estimates.',
      target: 'diagnose',
    },
    {
      label: 'Organic Farming',
      title: '14 Step-by-Step Guides',
      desc: 'Compost, vermicompost, neem extracts, biofertilisers, and soil health practices.',
      target: 'organic',
    },
    {
      label: 'Soil & Water Lab',
      title: 'ICAR Norm Analysis',
      desc: 'Upload PDF or photo reports—reads tested values honestly without guessing.',
      target: 'reports',
    },
    {
      label: 'Knowledge & Tools',
      title: 'Blogs & Calculators',
      desc: 'Curated farmer articles across 12 topics plus seed rate, compost, and area tools.',
      target: 'blogs',
    },
  ],
  hi: [
    {
      label: 'AI फसल डॉक्टर',
      title: '2 व्यावहारिक समाधान',
      desc: 'कम लागत का देसी उपाय और वैज्ञानिक विकल्प—अनुमानित ₹ खर्च के साथ।',
      target: 'diagnose',
    },
    {
      label: 'जैविक खेती',
      title: '14 आसान मार्गदर्शिकाएँ',
      desc: 'कंपोस्ट, केंचुआ खाद, नीम अर्क, जीवामृत व मिट्टी स्वास्थ्य के चरणबद्ध तरीके।',
      target: 'organic',
    },
    {
      label: 'मिट्टी व पानी जांच',
      title: 'ICAR मानक विश्लेषण',
      desc: 'PDF या फोटो रिपोर्ट अपलोड करें—सिर्फ जांचे गए मानों पर सटीक सलाह।',
      target: 'reports',
    },
    {
      label: 'ज्ञान और कैलकुलेटर',
      title: 'लेख व खेती उपकरण',
      desc: '12 विषयों पर भरोसेमंद लेख तथा बीज दर, खाद, और रकबा कैलकुलेटर।',
      target: 'blogs',
    },
  ],
  mr: [
    {
      label: 'AI पीक डॉक्टर',
      title: '2 व्यावहारिक उपाय',
      desc: 'कमी खर्चाचा उपाय व वैज्ञानिक पर्याय—अंदाजे ₹ खर्चासह स्पष्ट मार्गदर्शन.',
      target: 'diagnose',
    },
    {
      label: 'सेंद्रिय शेती',
      title: '14 सोपी मार्गदर्शने',
      desc: 'कंपोस्ट, गांडूळ खत, निंबोळी अर्क, जिवामृत व माती आरोग्य सुधारणा.',
      target: 'organic',
    },
    {
      label: 'माती व पाणी तपासणी',
      title: 'ICAR मानक विश्लेषण',
      desc: 'PDF किंवा फोटो अहवाल अपलोड करा—फक्त तपासलेल्या घटकांवर अचूक सल्ला.',
      target: 'reports',
    },
    {
      label: 'ज्ञान व कॅल्क्युलेटर',
      title: 'लेख आणि शेती साधने',
      desc: '12 विषयांवर माहितीपूर्ण लेख तसेच बियाणे दर, खत व क्षेत्रफळ कॅल्क्युलेटर.',
      target: 'blogs',
    },
  ],
};

export default function App() {
  const [adminRoute, setAdminRoute] = useState<boolean>(isAdminPath);
  const [language, setLanguage] = useState<SupportedLanguage>(readStoredLanguage);
  const [activeSection, setActiveSection] = useState('welcome');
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

  const handleLanguageChange = (nextLang: SupportedLanguage) => {
    setLanguage(nextLang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage quota errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const onPopState = () => setAdminRoute(isAdminPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (adminRoute) return;
    testConnection();

    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => {
        setGeminiConfigured(Boolean(data?.geminiConfigured));
      })
      .catch(() => {
        setGeminiConfigured(false);
      });
  }, [adminRoute]);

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
  };

  const pillars = HERO_PILLAR_COPY[language];

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#18291E] pb-20 lg:pb-0 overflow-x-hidden">
        <TopNav
          language={language}
          onLanguageChange={handleLanguageChange}
          activeSection={activeSection}
          onNavigate={handleNavigate}
        />

        <main className="flex-1">
          {/* Section 1: Hero Section Introducing FarmSetu */}
          <section id="welcome" className="py-8 sm:py-12 lg:py-14">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E3E6DE]">
                <p className="text-xs sm:text-sm font-medium text-[#3B4C40]">{t.noLoginNotice}</p>
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#166534]">
                  <button
                    type="button"
                    onClick={() => handleNavigate('ask-ai')}
                    className="hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <MessageSquareText className="w-3.5 h-3.5" />
                    <span>{t.navAskAi}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('crop-guidance')}
                    className="hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Leaf className="w-3.5 h-3.5" />
                    <span>{t.navCropGuide}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('reports')}
                    className="hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>{t.navSoilWater}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('discover')}
                    className="hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>{t.navOpportunities}</span>
                  </button>
                </div>
              </div>

              {geminiConfigured === false && (
                <div className="rounded-xl bg-[#FEF3C7] border border-[#FCD34D] p-3.5 text-xs sm:text-sm text-[#92400E]">
                  <strong>Server AI Notice:</strong> Live Gemini AI diagnostics require{' '}
                  <code>GEMINI_API_KEY</code> on the server. Sample demonstrations remain available
                  across every tool right now.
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
                      <Stethoscope className="w-4 h-4 shrink-0" />
                      <span>{t.primaryCta}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate('ask-ai')}
                      className="min-h-[48px] px-5 py-3 rounded-xl border border-[#CED6C8] bg-white text-[#18291E] text-sm font-medium hover:bg-[#F2F4EF] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <MessageSquareText className="w-4 h-4 text-[#166534] shrink-0" />
                      <span>{t.secondaryCta}</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="h-full min-h-[260px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-[#DCE2D7] bg-[#E8EDE2] relative">
                    <img
                      src={heroFarmingImg}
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

              {/* 4-Column Interactive Quick-Jump Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                {pillars.map((pillar) => (
                  <button
                    key={pillar.target}
                    type="button"
                    onClick={() => handleNavigate(pillar.target)}
                    className="text-left bg-white border border-[#DCE2D7] rounded-2xl p-4 space-y-1 hover:border-[#166534] transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-[#166534]">{pillar.label}</p>
                    <p className="text-sm font-semibold text-[#18291E]">{pillar.title}</p>
                    <p className="text-xs text-[#4E5D52] leading-relaxed">{pillar.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Section 2: AI Plant Doctor */}
          <FarmerDiagnosisSection
            language={language}
            onConsultationSaved={handleConsultationSaved}
            onInsightsUpdated={() => undefined}
          />

          {/* Section 3: Ask FarmSetu AI */}
          <AskFarmSetuSection language={language} />

          {/* Section 4: Organic Farming Knowledge Centre (14 Topics) */}
          <OrganicFarmingSection language={language} />

          {/* Section 5: Crop Guidance & Smart Farming Technologies */}
          <CropGuidanceSection language={language} />

          {/* Section 6: Soil & Water Guidance */}
          <SoilWaterAnalyserSection
            language={language}
            onConsultationSaved={handleConsultationSaved}
          />

          {/* Section 7: Free Farming Knowledge Centre / Blogs (12 Categories) */}
          <FarmingBlogsSection language={language} />

          {/* Section 8: Practical Farming Calculators */}
          <FarmingCalculatorsSection language={language} />

          {/* Section 9: Crop & Market Opportunities + Regional Weather */}
          <DiscoverNextCropSection language={language} />
          <LocalInsightsMapSection language={language} />

          {/* Section 10: About FarmSetu & Contact Information */}
          <AboutAndPrivacySection
            language={language}
            savedReceipts={savedReceipts}
            onReceiptWithdrawn={handleReceiptWithdrawn}
          />
        </main>

        {/* Public Footer (Zero R&D portal links or admin links exposed) */}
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
                className="hover:text-[#166534] cursor-pointer inline-flex items-center gap-1"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>{t.navPlantDoctor}</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('organic')}
                className="hover:text-[#166534] cursor-pointer inline-flex items-center gap-1"
              >
                <Leaf className="w-3.5 h-3.5" />
                <span>{t.navOrganic}</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('blogs')}
                className="hover:text-[#166534] cursor-pointer inline-flex items-center gap-1"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.navBlogs}</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('calculators')}
                className="hover:text-[#166534] cursor-pointer inline-flex items-center gap-1"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>{t.navCalculators}</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('about')}
                className="hover:text-[#166534] cursor-pointer"
              >
                {t.navAbout}
              </button>
            </div>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}
