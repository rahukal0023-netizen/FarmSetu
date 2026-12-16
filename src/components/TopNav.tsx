import React from 'react';
import { FlaskConical, Lightbulb, Sprout, Stethoscope } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { SupportedLanguage } from '../types/farmsetu';

interface TopNavProps {
  language: SupportedLanguage;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export const TopNav: React.FC<TopNavProps> = ({ language, onNavigate }) => {
  const t = TRANSLATIONS[language];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FAF9F5]/95 backdrop-blur-md border-b border-[#E3E6DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#welcome"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('welcome');
            }}
            className="text-xl font-bold tracking-tight text-[#166534] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#166534] rounded"
          >
            FarmSetu
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#3B4C40]">
            <a
              href="#diagnose"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('diagnose');
              }}
              className="hover:text-[#166534] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navDiagnose}
            </a>
            <a
              href="#reports"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('reports');
              }}
              className="hover:text-[#166534] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navReports}
            </a>
            <a
              href="#discover"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('discover');
              }}
              className="hover:text-[#166534] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navCrops}
            </a>
            <a
              href="#ideas"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('ideas');
              }}
              className="hover:text-[#166534] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navIdeas}
            </a>
            <a
              href="#research"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('research');
              }}
              className="hover:text-[#166534] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navResearch}
            </a>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('diagnose')}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-[#166534] text-white text-sm font-medium hover:bg-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.primaryCta}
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
          className="flex flex-col items-center justify-center min-h-[44px] text-[#166534] hover:bg-[#F2F4EF] transition-colors"
        >
          <Stethoscope className="w-5 h-5" />
          <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap">{t.navDiagnose}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('reports')}
          className="flex flex-col items-center justify-center min-h-[44px] text-[#3B4C40] hover:bg-[#F2F4EF] transition-colors"
        >
          <FlaskConical className="w-5 h-5" />
          <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap">{t.navReports}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="flex flex-col items-center justify-center min-h-[44px] text-[#3B4C40] hover:bg-[#F2F4EF] transition-colors"
        >
          <Sprout className="w-5 h-5" />
          <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap">{t.navCrops}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('ideas')}
          className="flex flex-col items-center justify-center min-h-[44px] text-[#3B4C40] hover:bg-[#F2F4EF] transition-colors"
        >
          <Lightbulb className="w-5 h-5" />
          <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap">{t.navIdeas}</span>
        </button>
      </nav>
    </>
  );
};
