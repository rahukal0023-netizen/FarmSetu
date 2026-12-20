import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Search,
} from 'lucide-react';
import {
  KNOWLEDGE_HUB_ARTICLES,
  KNOWLEDGE_HUB_CATEGORIES,
} from '../data/knowledgeHubArticles';
import { getUiStrings } from '../i18n';
import type { KnowledgeHubArticle, KnowledgeHubCategory, SupportedLanguage } from '../types/farmsetu';
import { FarmingBlogsSection } from './FarmingBlogsSection';
import { OrganicFarmingSection } from './OrganicFarmingSection';

interface KnowledgeHubSectionProps {
  language: SupportedLanguage;
  onOpenResearch?: (prefill: { topic: string; subject: string; question?: string }) => void;
}

type HubTab = 'library' | 'organic' | 'blogs';

export const KnowledgeHubSection: React.FC<KnowledgeHubSectionProps> = ({
  language,
  onOpenResearch,
}) => {
  const s = getUiStrings(language);
  const k = s.knowledgeHub;

  const [activeTab, setActiveTab] = useState<HubTab>('library');
  const [selectedCategory, setSelectedCategory] = useState<KnowledgeHubCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string>(KNOWLEDGE_HUB_ARTICLES[0].id);
  const [translatedMap, setTranslatedMap] = useState<Record<string, string>>({});

  // Translate visible article titles/summaries and expanded article details dynamically when HI/MR is selected
  useEffect(() => {
    if (language === 'en' || activeTab !== 'library') return;
    let cancelled = false;
    const missing: string[] = [];

    for (const art of KNOWLEDGE_HUB_ARTICLES) {
      if (!translatedMap[`${language}::${art.title}`]) missing.push(art.title);
      if (!translatedMap[`${language}::${art.simpleExplanation}`]) missing.push(art.simpleExplanation);
      if (art.id === expandedId) {
        for (const str of [
          art.investmentEstimateInr,
          art.soilAndClimate,
          art.waterRequirements,
          art.indianSuitability,
          ...art.stepByStepProcess,
          ...art.advantages,
          ...art.disadvantages,
          ...art.commonMistakes,
          ...art.risks,
        ]) {
          if (!translatedMap[`${language}::${str}`]) missing.push(str);
        }
      }
    }

    const unique = Array.from(new Set(missing)).slice(0, 20);
    if (unique.length === 0) return;

    fetch('/api/translate-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetLanguage: language, texts: unique }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.translations || data.fallback) return;
        setTranslatedMap((prev) => {
          const next = { ...prev };
          for (const [src, val] of Object.entries(data.translations as Record<string, string>)) {
            if (val) next[`${language}::${src}`] = val;
          }
          return next;
        });
      })
      .catch(() => {
        // Keep original text cleanly if offline
      });

    return () => {
      cancelled = true;
    };
  }, [language, activeTab, expandedId, translatedMap]);

  const tr = (text: string) =>
    language === 'en' ? text : translatedMap[`${language}::${text}`] || text;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KNOWLEDGE_HUB_ARTICLES.filter((art: KnowledgeHubArticle) => {
      if (selectedCategory !== 'all' && art.category !== selectedCategory) return false;
      if (!q) return true;
      const catLoc = k.categories[art.category].toLowerCase();
      return (
        art.title.toLowerCase().includes(q) ||
        tr(art.title).toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q) ||
        catLoc.includes(q) ||
        art.simpleExplanation.toLowerCase().includes(q) ||
        art.indianSuitability.toLowerCase().includes(q)
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, query, language, translatedMap, k.categories]);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3E6DE] pb-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#166534]">{k.eyebrow}</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E]">{k.title}</h2>
        </div>

        <div className="inline-flex flex-wrap items-center rounded-xl border border-[#CED6C8] bg-white p-1 gap-1">
          {(
            [
              { id: 'library', label: k.tabLibrary },
              { id: 'organic', label: k.tabOrganic },
              { id: 'blogs', label: k.tabBlogs },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#166534] text-white'
                  : 'text-[#3B4C40] hover:bg-[#F2F4EF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'library' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-7 relative">
              <Search className="w-4 h-4 text-[#607064] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={k.searchPlaceholder}
                className="w-full min-h-[40px] pl-9 pr-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
              />
            </div>
            <div className="md:col-span-5">
              <select
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value as KnowledgeHubCategory | 'all')
                }
                aria-label={k.filterAria}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
              >
                <option value="all">
                  {k.allCategoriesPrefix} ({KNOWLEDGE_HUB_ARTICLES.length})
                </option>
                {KNOWLEDGE_HUB_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {k.categories[cat]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-xs text-[#607064]">{k.attributionNote}</p>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#DCE2D7] bg-white p-8 text-center text-sm text-[#4E5D52]">
              {k.emptyState}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((art) => {
                const isOpen = expandedId === art.id;
                return (
                  <article
                    key={art.id}
                    className="rounded-2xl border border-[#DCE2D7] bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? '' : art.id)}
                      className="w-full text-left px-4 sm:px-5 py-4 flex items-start justify-between gap-4 hover:bg-[#FAF9F5] cursor-pointer"
                    >
                      <div className="space-y-1 min-w-0">
                        <p className="text-xs font-semibold text-[#166534]">
                          {k.categories[art.category]} · {k.verifiedLabel} {art.lastVerifiedDate}
                        </p>
                        <h3 className="text-sm sm:text-base font-bold text-[#18291E] break-words">
                          {tr(art.title)}
                        </h3>
                        <p className="text-xs text-[#4E5D52] leading-relaxed">
                          {tr(art.simpleExplanation)}
                        </p>
                      </div>
                      <span className="shrink-0 mt-1 text-[#4E5D52]">
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5" />
                        ) : (
                          <ChevronDown className="w-5 h-5" />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-[#ECEFE8] space-y-4 text-xs text-[#3B4C40]">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#FAF9F5] border border-[#ECEFE8] rounded-xl p-3.5">
                          <div>
                            <p className="font-semibold text-[#18291E]">{k.estInvestment}</p>
                            <p className="font-mono-tabular mt-0.5">{tr(art.investmentEstimateInr)}</p>
                          </div>
                          <div>
                            <p className="font-semibold text-[#18291E]">{k.soilClimate}</p>
                            <p className="mt-0.5">{tr(art.soilAndClimate)}</p>
                          </div>
                          <div>
                            <p className="font-semibold text-[#18291E]">{k.waterNeeds}</p>
                            <p className="mt-0.5">{tr(art.waterRequirements)}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-bold text-[#18291E] mb-1.5">{k.stepsHeading}</h4>
                            <ol className="list-decimal pl-4 space-y-1">
                              {art.stepByStepProcess.map((step, i) => (
                                <li key={i}>{tr(step)}</li>
                              ))}
                            </ol>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <h4 className="font-bold text-[#18291E] mb-1">{k.materialsHeading}</h4>
                              <p>{art.requiredMaterials.map((m) => tr(m)).join(' · ')}</p>
                            </div>
                            <div>
                              <h4 className="font-bold text-[#18291E] mb-1">{k.indianSuitability}</h4>
                              <p>{tr(art.indianSuitability)}</p>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#ECEFE8]">
                          <div>
                            <h4 className="font-bold text-[#166534] mb-1">{k.advantagesHeading}</h4>
                            <ul className="list-disc pl-4 space-y-0.5">
                              {art.advantages.map((a, i) => (
                                <li key={i}>{tr(a)}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-bold text-[#B45309] mb-1">{k.disadvantagesHeading}</h4>
                            <ul className="list-disc pl-4 space-y-0.5">
                              {art.disadvantages.map((d, i) => (
                                <li key={`d-${i}`}>{tr(d)}</li>
                              ))}
                              {art.commonMistakes.map((m, i) => (
                                <li key={`m-${i}`}>{tr(m)}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="rounded-lg bg-[#FDF8EF] border border-[#EFE2C6] p-2.5 text-[#78350F] flex items-start gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-[#B45309] shrink-0 mt-0.5" />
                          <span>
                            <strong>{k.risksLabel}</strong> {art.risks.map((r) => tr(r)).join(' ')}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#ECEFE8]">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="font-semibold text-[#18291E] inline-flex items-center gap-1">
                              <BookOpen className="w-3.5 h-3.5 text-[#166534]" /> {k.sourcesLabel}
                            </span>
                            {art.references.map((ref) => (
                              <a
                                key={ref.name}
                                href={ref.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#166534] hover:underline inline-flex items-center gap-1"
                              >
                                <span>
                                  {ref.organization}: {ref.name}
                                </span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ))}
                          </div>

                          {onOpenResearch && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenResearch({
                                  topic: art.category,
                                  subject: tr(art.title),
                                  question: `Give me a practical implementation checklist, local INR cost considerations, and risk checks for applying "${art.title}" on my farm.`,
                                })
                              }
                              className="text-xs font-semibold text-[#166534] hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Search className="w-3.5 h-3.5" />
                              <span>{s.common.exploreInDetail}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'organic' && <OrganicFarmingSection language={language} />}
      {activeTab === 'blogs' && <FarmingBlogsSection language={language} />}
    </div>
  );
};
