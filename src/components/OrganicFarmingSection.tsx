import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  IndianRupee,
  Leaf,
  Search,
  Sprout,
} from 'lucide-react';
import organicImg from '../assets/images/organic_compost_mulch_1797409896001.jpg';
import { getLocalizedOrganicContent, ORGANIC_FARMING_GUIDES } from '../data/organicFarmingGuides';
import { TRANSLATIONS } from '../i18n/translations';
import type { SupportedLanguage } from '../types/farmsetu';

interface OrganicFarmingSectionProps {
  language: SupportedLanguage;
}

const LABELS: Record<
  SupportedLanguage,
  {
    scientificTag: string;
    traditionalTag: string;
    whatItIs: string;
    materials: string;
    cost: string;
    steps: string;
    crops: string;
    benefits: string;
    limitations: string;
    evaluate: string;
    regionCaution: string;
    source: string;
    openGuide: string;
    closeGuide: string;
  }
> = {
  en: {
    scientificTag: 'Scientifically Validated',
    traditionalTag: 'Traditional Practice',
    whatItIs: '1. What It Is',
    materials: '2. Materials Required',
    cost: '3. Approximate Preparation / Implementation Cost',
    steps: '4. Step-by-Step Implementation',
    crops: '5. Crops Where Useful',
    benefits: '6. Expected Benefits',
    limitations: '7. Limitations & Precautions',
    evaluate: '8. How Farmers Can Evaluate Results',
    regionCaution: 'Crop & Region Caution',
    source: 'Reference Basis',
    openGuide: 'Open 8-Point Practical Manual',
    closeGuide: 'Collapse Manual',
  },
  hi: {
    scientificTag: 'वैज्ञानिक प्रमाणित',
    traditionalTag: 'पारंपरिक अभ्यास',
    whatItIs: '1. यह क्या है',
    materials: '2. आवश्यक सामग्री',
    cost: '3. अनुमानित तैयारी / उपयोग लागत',
    steps: '4. चरण-दर-चरण उपयोग विधि',
    crops: '5. किन फसलों में उपयोगी',
    benefits: '6. संभावित लाभ',
    limitations: '7. सीमाएं व सावधानियां',
    evaluate: '8. किसान परिणाम कैसे जांचें',
    regionCaution: 'फसल व क्षेत्रीय सावधानी',
    source: 'संदर्भ आधार',
    openGuide: '8-बिंदु पूर्ण मार्गदर्शिका खोलें',
    closeGuide: 'बंद करें',
  },
  mr: {
    scientificTag: 'वैज्ञानिक प्रमाणित',
    traditionalTag: 'पारंपरिक पद्धत',
    whatItIs: '१. ही पद्धत काय आहे',
    materials: '२. आवश्यक साहित्य',
    cost: '३. अंदाजे तयारी व अंमलबजावणी खर्च',
    steps: '४. टप्प्याटप्प्याने कृती',
    crops: '५. कोणत्या पिकांत उपयुक्त',
    benefits: '६. अपेक्षित फायदे',
    limitations: '७. मर्यादा आणि खबरदारी',
    evaluate: '८. शेतकरी परिणाम कसे तपासू शकतात',
    regionCaution: 'पीक व प्रादेशिक सूचना',
    source: 'संदर्भ आधार',
    openGuide: '८-मुद्द्यांची सविस्तर मार्गदर्शिका पहा',
    closeGuide: 'बंद करा',
  },
};

export const OrganicFarmingSection: React.FC<OrganicFarmingSectionProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const l = LABELS[language];
  const [filterBasis, setFilterBasis] = useState<'all' | 'scientifically_validated' | 'traditional_practice'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<string>(ORGANIC_FARMING_GUIDES[0].id);

  const filteredGuides = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return ORGANIC_FARMING_GUIDES.filter((g) => {
      if (filterBasis !== 'all' && g.validationBasis !== filterBasis) return false;
      if (!q) return true;
      const loc = getLocalizedOrganicContent(g, language);
      const enLoc = g.en;
      return (
        loc.title.toLowerCase().includes(q) ||
        loc.whatItIs.toLowerCase().includes(q) ||
        loc.usefulCrops.toLowerCase().includes(q) ||
        enLoc.title.toLowerCase().includes(q)
      );
    });
  }, [filterBasis, searchTerm, language]);

  return (
    <section id="organic" className="py-12 sm:py-16 border-t border-[#E3E6DE] bg-[#FAF9F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-2">
            <p className="text-xs font-semibold text-[#166534]">03. Organic Farming Knowledge Centre</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
              {t.organicTitle}
            </h2>
            <p className="text-base text-[#4E5D52] leading-relaxed">{t.organicSub}</p>
          </div>
          <div className="lg:col-span-5">
            <div className="h-44 sm:h-48 rounded-2xl overflow-hidden border border-[#DCE2D7] bg-[#E8EDE2]">
              <img
                src={organicImg}
                alt="Organic composting and straw mulching in Indian agriculture"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Search & Basis Filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: t.organicFilterAll },
                { id: 'scientifically_validated', label: t.organicFilterScientific },
                { id: 'traditional_practice', label: t.organicFilterTraditional },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterBasis(tab.id)}
                className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  filterBasis === tab.id
                    ? 'bg-[#166534] text-white'
                    : 'bg-white border border-[#DCE2D7] text-[#3B4C40] hover:bg-[#F2F4EF]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#4E5D52] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.organicSearchPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#CED6C8] bg-white text-sm text-[#18291E] focus:outline-none focus:ring-2 focus:ring-[#166534]"
            />
          </div>
        </div>

        {/* 14 Practices Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredGuides.map((guide, index) => {
            const c = getLocalizedOrganicContent(guide, language);
            const isOpen = expandedId === guide.id;
            const basisText =
              guide.validationBasis === 'scientifically_validated'
                ? l.scientificTag
                : l.traditionalTag;

            return (
              <article
                key={guide.id}
                className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Unboxed zero-pill metadata */}
                  <p className="text-xs text-[#4E5D52] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-mono-tabular font-semibold text-[#166534]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>·</span>
                    <span className="font-semibold text-[#18291E]">{basisText}</span>
                    <span>·</span>
                    <span>{guide.sourceCitation}</span>
                  </p>

                  <h3 className="text-lg font-bold text-[#18291E] leading-snug">{c.title}</h3>
                  <p className="text-sm text-[#3B4C40] leading-relaxed">{c.whatItIs}</p>

                  <div className="pt-2 border-t border-[#ECEFE8] flex items-start gap-2 text-xs text-[#18291E]">
                    <IndianRupee className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[#4E5D52] block">{l.cost}</span>
                      <span className="font-mono-tabular font-semibold">{c.approxCostInr}</span>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="pt-4 border-t border-[#ECEFE8] space-y-4 text-sm">
                      <div>
                        <p className="text-xs font-semibold text-[#166534] mb-1.5">{l.materials}</p>
                        <ul className="space-y-1 text-xs text-[#3B4C40]">
                          {c.materialsRequired.map((m, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <Leaf className="w-3.5 h-3.5 text-[#166534] shrink-0 mt-0.5" />
                              <span>{m}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-[#166534] mb-1.5">{l.steps}</p>
                        <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#18291E] leading-relaxed">
                          {c.steps.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ol>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="rounded-xl bg-[#FAF9F5] border border-[#DCE2D7] p-3 space-y-1">
                          <p className="font-semibold text-[#18291E] flex items-center gap-1.5">
                            <Sprout className="w-3.5 h-3.5 text-[#166534]" />
                            {l.crops}
                          </p>
                          <p className="text-[#3B4C40]">{c.usefulCrops}</p>
                        </div>
                        <div className="rounded-xl bg-[#F4F6F1] border border-[#DCE2D7] p-3 space-y-1">
                          <p className="font-semibold text-[#18291E] flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#166534]" />
                            {l.benefits}
                          </p>
                          <p className="text-[#3B4C40]">{c.expectedBenefits}</p>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#FDF8EF] border border-[#EFE2C6] p-3.5 space-y-1.5 text-xs">
                        <p className="font-semibold text-[#92400E] flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {l.limitations}
                        </p>
                        <p className="text-[#78350F] leading-relaxed">{c.limitationsAndPrecautions}</p>
                        <p className="text-[#78350F]">
                          <strong>{l.regionCaution}:</strong> {c.cropRegionCaution}
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#F2F4EF] border border-[#DCE2D7] p-3.5 space-y-1 text-xs">
                        <p className="font-semibold text-[#166534]">{l.evaluate}</p>
                        <p className="text-[#18291E] leading-relaxed">{c.howToEvaluate}</p>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? '' : guide.id)}
                  className="min-h-[42px] w-full px-4 py-2 rounded-xl border border-[#CED6C8] text-xs font-semibold text-[#166534] hover:bg-[#F2F4EF] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{isOpen ? l.closeGuide : l.openGuide}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
