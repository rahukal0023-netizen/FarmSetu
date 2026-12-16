import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, IndianRupee, Search } from 'lucide-react';
import { SMART_FARMING_IDEAS } from '../data/smartFarmingIdeas';
import { TRANSLATIONS } from '../i18n/translations';
import type { SupportedLanguage } from '../types/farmsetu';

interface SmartFarmingIdeasSectionProps {
  language: SupportedLanguage;
}

const CATEGORIES = [
  'All',
  'Irrigation & Solar',
  'Soil & Waste Recycling',
  'Organic & Natural',
  'Low-Cost Sensors & IoT',
  'Machinery & Post-Harvest',
  'Climate-Resilient Crops',
] as const;

export const SmartFarmingIdeasSection: React.FC<SmartFarmingIdeasSectionProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(SMART_FARMING_IDEAS[0].id);

  const filteredIdeas = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return SMART_FARMING_IDEAS.filter((idea) => {
      const catMatch = selectedCategory === 'All' || idea.category === selectedCategory;
      const textMatch =
        !q ||
        idea.title.toLowerCase().includes(q) ||
        idea.summary.toLowerCase().includes(q) ||
        idea.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [selectedCategory, searchTerm]);

  return (
    <section id="ideas" className="py-12 sm:py-16 border-t border-[#E3E6DE] bg-[#F4F6F1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[#166534]">04.5 Affordable Rural Innovation Library</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
              {t.ideasSectionTitle}
            </h2>
            <p className="text-base text-[#4E5D52] leading-relaxed">{t.ideasSectionSub}</p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[#4E5D52] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search drip, solar, compost..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#CED6C8] bg-white text-sm text-[#18291E] focus:outline-none focus:ring-2 focus:ring-[#166534]"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#166534] text-white'
                  : 'bg-white border border-[#DCE2D7] text-[#3B4C40] hover:bg-[#ECEFE8]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredIdeas.map((idea) => {
            const isOpen = expandedId === idea.id;
            return (
              <article
                key={idea.id}
                className="bg-white border border-[#DCE2D7] rounded-2xl overflow-hidden flex flex-col"
              >
                {idea.imageUrl && (
                  <div className="h-48 bg-[#E8EDE2] overflow-hidden">
                    <img
                      src={idea.imageUrl}
                      alt={idea.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <p className="text-xs text-[#4E5D52]">
                      {idea.category} · {idea.smallholderPriority}
                    </p>
                    <h3 className="text-lg font-bold text-[#18291E] leading-snug">{idea.title}</h3>
                    <p className="text-sm text-[#3B4C40] leading-relaxed">{idea.summary}</p>

                    <div className="flex items-start gap-2 pt-2 border-t border-[#ECEFE8] text-sm">
                      <IndianRupee className="w-4 h-4 text-[#166534] mt-0.5 shrink-0" />
                      <div>
                        <span className="text-xs text-[#4E5D52] block">Estimated Investment</span>
                        <span className="font-mono-tabular font-medium text-[#18291E]">
                          {idea.estimatedInvestmentInr}
                        </span>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="pt-3 border-t border-[#ECEFE8] space-y-3 text-sm">
                        <div>
                          <p className="text-xs font-semibold text-[#3B4C40] mb-1">Implementation Steps</p>
                          <ol className="list-decimal list-inside space-y-1 text-[#18291E]">
                            {idea.implementationSteps.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ol>
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-[#166534] mb-1">Key Benefits</p>
                          <ul className="space-y-1 text-[#3B4C40]">
                            {idea.benefits.map((b, i) => (
                              <li key={i}>· {b}</li>
                            ))}
                          </ul>
                        </div>

                        <p className="text-xs text-[#78350F] bg-[#FDF8EF] border border-[#EFE2C6] rounded-lg p-3">
                          <strong>Limitations:</strong> {idea.limitations}
                        </p>

                        <p className="text-xs text-[#18291E]">
                          <strong>Potential Return:</strong> {idea.potentialReturn}
                        </p>
                        <p className="text-xs text-[#4E5D52]">Reference: {idea.reference}</p>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : idea.id)}
                    className="min-h-[42px] w-full px-4 py-2 rounded-xl border border-[#CED6C8] text-xs font-semibold text-[#166534] hover:bg-[#F2F4EF] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>{isOpen ? 'Hide Implementation Guide' : 'View Steps, Cost & Limitations'}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
