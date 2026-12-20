import React from 'react';
import {
  BookOpen,
  Compass,
  Grid2x2,
  Home,
  TrendingUp,
  WifiOff,
} from 'lucide-react';
import { AVAILABLE_LANGUAGES, getLocaleTag, getUiStrings } from '../i18n';
import type { AppViewId, SupportedLanguage } from '../types/farmsetu';

interface AppShellProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  activeView: AppViewId;
  onSelectView: (view: AppViewId) => void;
  isOnline: boolean;
  lastSyncedAt: string | null;
  selectedDistrict: string;
  selectedState: string;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  language,
  onLanguageChange,
  activeView,
  onSelectView,
  isOnline,
  lastSyncedAt,
  selectedDistrict,
  selectedState,
  children,
}) => {
  const s = getUiStrings(language);
  const locale = getLocaleTag(language);

  const navItems: Array<{
    id: AppViewId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'home', label: s.nav.home, icon: Home },
    { id: 'crop-advisor', label: s.nav.cropAdvisor, icon: Compass },
    { id: 'market', label: s.nav.market, icon: TrendingUp },
    { id: 'knowledge', label: s.nav.knowledge, icon: BookOpen },
    { id: 'more', label: s.nav.more, icon: Grid2x2 },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF9F5] text-[#18291E] overflow-x-hidden">
      {/* Desktop Sidebar Navigation (240px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 border-r border-[#E3E6DE] bg-white sticky top-0 h-screen">
        <div className="px-5 h-16 flex items-center border-b border-[#E3E6DE]">
          <button
            type="button"
            onClick={() => onSelectView('home')}
            className="text-xl font-bold tracking-tight text-[#166534] cursor-pointer"
          >
            {s.common.brand}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label={s.nav.mainAria}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 min-h-[42px] rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EEF5F0] text-[#166534] font-semibold'
                    : 'text-[#3B4C40] hover:bg-[#F4F6F1]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E3E6DE] space-y-1.5 text-[11px] text-[#607064]">
          <p className="font-semibold text-[#18291E] truncate">
            {selectedDistrict}, {selectedState}
          </p>
          <p>
            {s.common.freeNoLogin}
            {lastSyncedAt
              ? ` · ${s.common.syncedAt} ${new Date(lastSyncedAt).toLocaleTimeString(locale, {
                  hour: '2-digit',
                  minute: '2-digit',
                })}`
              : ''}
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Top Bar */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-[#FAF9F5]/95 backdrop-blur-md border-b border-[#E3E6DE] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => onSelectView('home')}
              className="lg:hidden text-lg font-bold tracking-tight text-[#166534] shrink-0 cursor-pointer"
            >
              {s.common.brand}
            </button>
            <span className="hidden lg:inline text-sm font-semibold text-[#18291E] truncate">
              {navItems.find((i) => i.id === activeView)?.label}
            </span>
            <span className="hidden sm:inline text-xs text-[#607064] truncate">
              · {selectedDistrict}, {selectedState}
            </span>
          </div>

          <div
            role="group"
            aria-label={s.common.languageLabel}
            className="inline-flex items-center rounded-lg border border-[#CED6C8] bg-white p-0.5 shrink-0"
          >
            {AVAILABLE_LANGUAGES.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLanguageChange(opt.code)}
                aria-pressed={language === opt.code}
                className={`min-h-[32px] px-2 sm:px-3 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  language === opt.code
                    ? 'bg-[#166534] text-white'
                    : 'text-[#3B4C40] hover:bg-[#F2F4EF]'
                }`}
              >
                {opt.nativeLabel}
              </button>
            ))}
          </div>
        </header>

        {/* Honest Connectivity Banner (shown only when offline) */}
        {!isOnline && (
          <div className="bg-[#FEF3C7] border-b border-[#FCD34D] px-4 py-2 text-xs text-[#78350F] flex items-center justify-center gap-2">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>{s.common.offlineBanner}</span>
          </div>
        )}

        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-7 pb-20 lg:pb-10 min-w-0">
          {children}
        </main>

        <footer className="border-t border-[#E3E6DE] bg-white px-4 sm:px-6 py-5 pb-20 lg:pb-5 text-[11px] text-[#607064] flex flex-wrap items-center justify-between gap-2">
          <p>
            <strong className="text-[#18291E]">{s.common.brand}</strong> · {s.common.footerLine1}
          </p>
          <p>{s.common.footerLine2}</p>
        </footer>
      </div>

      {/* Mobile Sticky Bottom Navigation (5 items) */}
      <nav
        aria-label={s.nav.mobileAria}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E3E6DE] grid grid-cols-5 h-14"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`flex flex-col items-center justify-center min-h-[44px] min-w-0 px-1 transition-colors cursor-pointer ${
                active ? 'text-[#166534] font-semibold' : 'text-[#4E5D52]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-[10px] mt-0.5 truncate max-w-full leading-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
