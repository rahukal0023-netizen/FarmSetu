import React, { Suspense, useEffect, useState } from 'react';
import {
  Building2,
  Calculator,
  CloudSun,
  FlaskConical,
  Info,
  Leaf,
  MessageSquareText,
  Search,
  Stethoscope,
} from 'lucide-react';
import { AboutAndPrivacySection } from './components/AboutAndPrivacySection';
import { AppShell } from './components/AppShell';
import { AskFarmSetuSection } from './components/AskFarmSetuSection';
import { BuyerDiscoverySection } from './components/BuyerDiscoverySection';
import { CropGuidanceSection } from './components/CropGuidanceSection';
import { DiscoverNextCropSection } from './components/DiscoverNextCropSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FarmerDashboard } from './components/FarmerDashboard';
import { FarmerDiagnosisSection } from './components/FarmerDiagnosisSection';
import { FarmingCalculatorsSection } from './components/FarmingCalculatorsSection';
import { KnowledgeHubSection } from './components/KnowledgeHubSection';
import { LocalInsightsMapSection } from './components/LocalInsightsMapSection';
import { MarketIntelligenceSection } from './components/MarketIntelligenceSection';
import {
  type ResearchPrefillContext,
  ResearchRequestModal,
} from './components/ResearchRequestModal';
import { SoilWaterAnalyserSection } from './components/SoilWaterAnalyserSection';
import { useConnectivitySync } from './hooks/useConnectivitySync';
import { getUiStrings, readStoredLanguage, saveStoredLanguage } from './i18n';
import { testConnection } from './lib/firebase';
import type {
  AppViewId,
  MoreToolId,
  ResearchRequestDoc,
  SavedConsultationReceipt,
  SupportedLanguage,
} from './types/farmsetu';

const AdminPortal = React.lazy(() =>
  import('./components/admin/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);

const RECEIPTS_STORAGE_KEY = 'farmsetu_saved_receipts_v1';
const LOCATION_STORAGE_KEY = 'farmsetu_location_v2';
const RESEARCH_STORAGE_KEY = 'farmsetu_research_history_v2';

function isAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.toLowerCase();
  return p === '/admin' || p.startsWith('/admin/');
}

function readStoredLocation(): { state: string; district: string } {
  if (typeof window === 'undefined') return { state: 'Maharashtra', district: 'Nagpur' };
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: string; district?: string };
      if (parsed.state && parsed.district) {
        return { state: parsed.state, district: parsed.district };
      }
    }
  } catch {
    // Ignore
  }
  return { state: 'Maharashtra', district: 'Nagpur' };
}

const TOOL_ORDER: Array<{
  id: MoreToolId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'diagnose', icon: Stethoscope },
  { id: 'ask-ai', icon: MessageSquareText },
  { id: 'soil-water', icon: FlaskConical },
  { id: 'profit-calc', icon: Calculator },
  { id: 'weather', icon: CloudSun },
  { id: 'buyers', icon: Building2 },
  { id: 'research', icon: Search },
  { id: 'crop-guidance', icon: Leaf },
  { id: 'about', icon: Info },
];

export default function App() {
  const [adminRoute, setAdminRoute] = useState<boolean>(isAdminPath);
  const [language, setLanguage] = useState<SupportedLanguage>(readStoredLanguage);
  const [activeView, setActiveView] = useState<AppViewId>('home');
  const [activeMoreTool, setActiveMoreTool] = useState<MoreToolId>('diagnose');
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  const initialLoc = readStoredLocation();
  const [selectedState, setSelectedState] = useState(initialLoc.state);
  const [selectedDistrict, setSelectedDistrict] = useState(initialLoc.district);

  const [researchModalOpen, setResearchModalOpen] = useState(false);
  const [researchPrefill, setResearchPrefill] = useState<ResearchPrefillContext | null>(null);

  const [recentResearch, setRecentResearch] = useState<ResearchRequestDoc[]>(() => {
    try {
      const raw = localStorage.getItem(RESEARCH_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ResearchRequestDoc[]) : [];
    } catch {
      return [];
    }
  });

  const [savedReceipts, setSavedReceipts] = useState<SavedConsultationReceipt[]>(() => {
    try {
      const raw = localStorage.getItem(RECEIPTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedConsultationReceipt[]) : [];
    } catch {
      return [];
    }
  });

  const { isOnline, lastSyncedAt, reconnectTick, markSynced } = useConnectivitySync();
  const s = getUiStrings(language);

  const handleLanguageChange = (nextLang: SupportedLanguage) => {
    setLanguage(nextLang);
    saveStoredLanguage(nextLang);
  };

  const handleLocationChange = (state: string, district: string) => {
    setSelectedState(state);
    setSelectedDistrict(district);
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify({ state, district }));
    } catch {
      // Ignore
    }
  };

  const handleNavigateView = (view: AppViewId, tool?: MoreToolId) => {
    setActiveView(view);
    if (view === 'more' && tool) {
      if (tool === 'research') {
        handleOpenResearch({
          topic: 'Crop Planning',
          subject: `${selectedDistrict} farm query`,
          question: '',
        });
        return;
      }
      setActiveMoreTool(tool);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenResearch = (prefill: ResearchPrefillContext) => {
    setResearchPrefill(prefill);
    setResearchModalOpen(true);
  };

  const handleResearchSaved = (doc: ResearchRequestDoc) => {
    setRecentResearch((prev) => {
      const updated = [doc, ...prev.filter((r) => r.referenceCode !== doc.referenceCode)].slice(0, 10);
      try {
        localStorage.setItem(RESEARCH_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });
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
              {s.common.loadingAdmin}
            </div>
          }
        >
          <AdminPortal language={language} onLanguageChange={handleLanguageChange} />
        </Suspense>
      </ErrorBoundary>
    );
  }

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

  return (
    <ErrorBoundary>
      <AppShell
        language={language}
        onLanguageChange={handleLanguageChange}
        activeView={activeView}
        onSelectView={(v) => handleNavigateView(v)}
        isOnline={isOnline}
        lastSyncedAt={lastSyncedAt}
        selectedDistrict={selectedDistrict}
        selectedState={selectedState}
      >
        {activeView === 'home' && (
          <FarmerDashboard
            language={language}
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
            onLocationChange={handleLocationChange}
            onNavigateView={handleNavigateView}
            onOpenResearch={handleOpenResearch}
            recentResearch={recentResearch}
            isOnline={isOnline}
            reconnectTick={reconnectTick}
            onMarkSynced={markSynced}
            geminiConfigured={geminiConfigured}
          />
        )}

        {activeView === 'crop-advisor' && (
          <DiscoverNextCropSection
            language={language}
            defaultState={selectedState}
            defaultDistrict={selectedDistrict}
            onOpenResearch={handleOpenResearch}
          />
        )}

        {activeView === 'market' && (
          <MarketIntelligenceSection
            language={language}
            defaultState={selectedState}
            defaultDistrict={selectedDistrict}
            onNavigateBuyers={() => handleNavigateView('more', 'buyers')}
            onOpenResearch={handleOpenResearch}
          />
        )}

        {activeView === 'knowledge' && (
          <KnowledgeHubSection
            language={language}
            onOpenResearch={handleOpenResearch}
          />
        )}

        {activeView === 'more' && (
          <div className="space-y-5">
            {/* Compact Tool Switcher */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {TOOL_ORDER.map((tool) => {
                const Icon = tool.icon;
                const active = activeMoreTool === tool.id;
                const meta = s.nav.tools[tool.id];
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      if (tool.id === 'research') {
                        handleOpenResearch({
                          topic: 'Crop Planning',
                          subject: `${selectedDistrict} ${s.nav.tools.research.label}`,
                          question: '',
                        });
                        return;
                      }
                      setActiveMoreTool(tool.id);
                    }}
                    className={`text-left rounded-xl border p-3 transition-colors cursor-pointer min-w-0 ${
                      active
                        ? 'bg-[#EEF5F0] border-[#166534] text-[#166534]'
                        : 'bg-white border-[#DCE2D7] text-[#3B4C40] hover:border-[#166534]'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-1 shrink-0" />
                    <p className="text-xs font-bold leading-snug break-words">{meta.label}</p>
                    <p className="text-[11px] opacity-80 leading-tight mt-0.5 truncate">
                      {meta.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Tool View (all original FarmSetu features preserved cleanly) */}
            <div className="rounded-2xl border border-[#DCE2D7] bg-[#FAF9F5] overflow-hidden">
              {activeMoreTool === 'diagnose' && (
                <FarmerDiagnosisSection
                  language={language}
                  onConsultationSaved={handleConsultationSaved}
                  onInsightsUpdated={() => undefined}
                />
              )}
              {activeMoreTool === 'ask-ai' && (
                <AskFarmSetuSection language={language} />
              )}
              {activeMoreTool === 'soil-water' && (
                <SoilWaterAnalyserSection
                  language={language}
                  onConsultationSaved={handleConsultationSaved}
                />
              )}
              {activeMoreTool === 'profit-calc' && (
                <FarmingCalculatorsSection language={language} />
              )}
              {activeMoreTool === 'weather' && (
                <LocalInsightsMapSection language={language} />
              )}
              {activeMoreTool === 'buyers' && (
                <div className="p-4 sm:p-6">
                  <BuyerDiscoverySection
                    language={language}
                    onOpenResearch={handleOpenResearch}
                  />
                </div>
              )}
              {activeMoreTool === 'crop-guidance' && (
                <CropGuidanceSection language={language} />
              )}
              {activeMoreTool === 'about' && (
                <AboutAndPrivacySection
                  language={language}
                  savedReceipts={savedReceipts}
                  onReceiptWithdrawn={handleReceiptWithdrawn}
                />
              )}
            </div>
          </div>
        )}

        <ResearchRequestModal
          open={researchModalOpen}
          onClose={() => setResearchModalOpen(false)}
          language={language}
          defaultState={selectedState}
          defaultDistrict={selectedDistrict}
          prefill={researchPrefill}
          onRequestSaved={handleResearchSaved}
        />
      </AppShell>
    </ErrorBoundary>
  );
}
