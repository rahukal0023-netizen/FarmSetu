import React from 'react';
import { BookOpen, Leaf, MessageSquareText, Stethoscope } from 'lucide-react';
import { AVAILABLE_LANGUAGES, TRANSLATIONS } from '../i18n/translations';
import type { SupportedLanguage } from '../types/farmsetu';

interface TopNavProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  language,
  onLanguageChange,
  onNavigate,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FAF9F5]/95 backdrop-blur-md border-b border-[#E3E6DE]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#welcome"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('welcome');
            }}
            className="text-lg sm:text-xl font-bold tracking-tight text-[#166534] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#166534] rounded"
          >
            FarmSetu
          </a>

          {/* Zone 2: 5 concise single-line text nav links (Zero R&D portal link) */}
          <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-[#3B4C40]">
            <a
              href="#diagnose"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('diagnose');
              }}
              className="hover:text-[#166534] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navPlantDoctor}
            </a>
            <a
              href="#ask-ai"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('ask-ai');
              }}
              className="hover:text-[#166534] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navAskAi}
            </a>
            <a
              href="#organic"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('organic');
              }}
              className="hover:text-[#166534] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navOrganic}
            </a>
            <a
              href="#blogs"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('blogs');
              }}
              className="hover:text-[#166534] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navBlogs}
            </a>
            <a
              href="#calculators"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('calculators');
              }}
              className="hover:text-[#166534] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navCalculators}
            </a>
          </nav>

          {/* Zone 3: Prominent Language Selector + Primary CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              role="group"
              aria-label={t.languageLabel}
              className="inline-flex items-center rounded-lg border border-[#CED6C8] bg-white p-0.5"
            >
              {AVAILABLE_LANGUAGES.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  aria-pressed={language === opt.code}
                  className={`min-h-[34px] px-2 sm:px-3 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    language === opt.code
                      ? 'bg-[#166534] text-white'
                      : 'text-[#3B4C40] hover:bg-[#F2F4EF]'
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('diagnose')}
              className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-lg bg-[#166534] text-white text-sm font-medium hover:bg-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navPlantDoctor}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation (keeps sticky height <= 15% viewport) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E3E6DE] grid grid-cols-4 h-14"
      >
        <button
          type="button"
          onClick={() => onNavigate('diagnose')}
          className="flex flex-col items-center justify-center min-h-[44px] min-w-0 px-1 text-[#166534] hover:bg-[#F2F4EF] transition-colors"
        >
          <Stethoscope className="w-5 h-5 shrink-0" />
          <span className="text-[10px] sm:text-[11px] font-medium mt-0.5 truncate max-w-full leading-tight">{t.navPlantDoctor}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('ask-ai')}
          className="flex flex-col items-center justify-center min-h-[44px] min-w-0 px-1 text-[#3B4C40] hover:bg-[#F2F4EF] transition-colors"
        >
          <MessageSquareText className="w-5 h-5 shrink-0" />
          <span className="text-[10px] sm:text-[11px] font-medium mt-0.5 truncate max-w-full leading-tight">{t.navAskAi}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('organic')}
          className="flex flex-col items-center justify-center min-h-[44px] min-w-0 px-1 text-[#3B4C40] hover:bg-[#F2F4EF] transition-colors"
        >
          <Leaf className="w-5 h-5 shrink-0" />
          <span className="text-[10px] sm:text-[11px] font-medium mt-0.5 truncate max-w-full leading-tight">{t.navOrganic}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('blogs')}
          className="flex flex-col items-center justify-center min-h-[44px] min-w-0 px-1 text-[#3B4C40] hover:bg-[#F2F4EF] transition-colors"
        >
          <BookOpen className="w-5 h-5 shrink-0" />
          <span className="text-[10px] sm:text-[11px] font-medium mt-0.5 truncate max-w-full leading-tight">{t.navBlogs}</span>
        </button>
      </nav>
    </>
  );
};
