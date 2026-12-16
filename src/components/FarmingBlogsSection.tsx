import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Clock,
  ExternalLink,
  Search,
  Share2,
} from 'lucide-react';
import blogImg from '../assets/images/blog_soil_water_1797409898263.jpg';
import {
  BLOG_CATEGORIES,
  BLOG_CATEGORY_LABELS,
  CURATED_BLOG_ARTICLES,
  getLocalizedBlogContent,
} from '../data/farmingBlogs';
import { TRANSLATIONS } from '../i18n/translations';
import { fetchPublishedBlogs } from '../lib/firebase';
import type { BlogArticleDoc, BlogCategory, SupportedLanguage } from '../types/farmsetu';

interface FarmingBlogsSectionProps {
  language: SupportedLanguage;
}

export const FarmingBlogsSection: React.FC<FarmingBlogsSectionProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const [firestoreBlogs, setFirestoreBlogs] = useState<BlogArticleDoc[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<'all' | BlogCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'latest'>('popular');
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [dynamicTranslations, setDynamicTranslations] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchPublishedBlogs(50)
      .then((rows) => {
        if (rows.length > 0) setFirestoreBlogs(rows);
      })
      .catch(() => undefined);
  }, []);

  const allArticles = useMemo(() => {
    const map = new Map<string, BlogArticleDoc>();
    for (const a of CURATED_BLOG_ARTICLES) map.set(a.articleId, a);
    for (const a of firestoreBlogs) map.set(a.articleId, a);
    return Array.from(map.values());
  }, [firestoreBlogs]);

  // Dynamically translate admin-created English Firestore articles that don't yet have native hi/mr fields
  useEffect(() => {
    if (language === 'en' || firestoreBlogs.length === 0) return;

    const missingTexts: string[] = [];
    for (const art of firestoreBlogs) {
      const loc = getLocalizedBlogContent(art, language);
      if (loc.isOriginalLangFallback) {
        if (!dynamicTranslations[`${language}::${art.title}`]) missingTexts.push(art.title);
        if (!dynamicTranslations[`${language}::${art.summary}`]) missingTexts.push(art.summary);
        if (activeArticleId === art.articleId && !dynamicTranslations[`${language}::${art.content}`]) {
          missingTexts.push(art.content);
        }
      }
    }

    if (missingTexts.length === 0) return;

    let cancelled = false;
    fetch('/api/translate-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetLanguage: language, texts: missingTexts.slice(0, 15) }),
    })
      .then((r) => r.json())
      .then((data: { translations?: Record<string, string> }) => {
        if (cancelled || !data?.translations) return;
        setDynamicTranslations((prev) => {
          const next = { ...prev };
          for (const [src, val] of Object.entries(data.translations || {})) {
            next[`${language}::${src}`] = val;
          }
          return next;
        });
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [language, firestoreBlogs, activeArticleId, dynamicTranslations]);

  const resolveDisplay = (article: BlogArticleDoc) => {
    const loc = getLocalizedBlogContent(article, language);
    if (!loc.isOriginalLangFallback || language === 'en') return loc;
    return {
      title: dynamicTranslations[`${language}::${article.title}`] || loc.title,
      summary: dynamicTranslations[`${language}::${article.summary}`] || loc.summary,
      content: dynamicTranslations[`${language}::${article.content}`] || loc.content,
      isOriginalLangFallback: !dynamicTranslations[`${language}::${article.title}`],
    };
  };

  const filteredArticles = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = allArticles.filter((art) => {
      if (selectedCategory !== 'all' && art.category !== selectedCategory) return false;
      if (!q) return true;
      const disp = resolveDisplay(art);
      return (
        disp.title.toLowerCase().includes(q) ||
        disp.summary.toLowerCase().includes(q) ||
        art.title.toLowerCase().includes(q) ||
        art.sourceAttribution.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q)
      );
    });

    list.sort((a, b) => {
      if (sortBy === 'popular') {
        if (a.isPopular !== b.isPopular) return a.isPopular ? -1 : 1;
      }
      return (b.publishedDate || '').localeCompare(a.publishedDate || '');
    });

    return list;
  }, [allArticles, selectedCategory, searchTerm, sortBy, language, dynamicTranslations]);

  const activeArticle = useMemo(
    () => allArticles.find((a) => a.articleId === activeArticleId) || null,
    [allArticles, activeArticleId]
  );

  const relatedArticles = useMemo(() => {
    if (!activeArticle) return [];
    return allArticles
      .filter((a) => a.articleId !== activeArticle.articleId)
      .sort((a, b) => (a.category === activeArticle.category ? -1 : b.category === activeArticle.category ? 1 : 0))
      .slice(0, 3);
  }, [allArticles, activeArticle]);

  const handleShare = async (article: BlogArticleDoc) => {
    const disp = resolveDisplay(article);
    const shareText = `${disp.title} — ${disp.summary} (${article.sourceAttribution}) | FarmSetu`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: disp.title,
          text: shareText,
          url: window.location.href,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
      }
      setCopiedId(article.articleId);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // User dismissed share sheet cleanly
    }
  };

  return (
    <section id="blogs" className="py-12 sm:py-16 border-t border-[#E3E6DE] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-2">
            <p className="text-xs font-semibold text-[#166534]">06. Free Farming Knowledge Centre</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
              {t.blogsTitle}
            </h2>
            <p className="text-base text-[#4E5D52] leading-relaxed">{t.blogsSub}</p>
          </div>
          <div className="lg:col-span-5">
            <div className="h-44 sm:h-48 rounded-2xl overflow-hidden border border-[#DCE2D7] bg-[#E8EDE2]">
              <img
                src={blogImg}
                alt="Healthy soil and drip irrigated Indian farmland"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Search + Sort Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#4E5D52] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setActiveArticleId(null);
              }}
              placeholder={t.blogsSearchPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm text-[#18291E] focus:outline-none focus:ring-2 focus:ring-[#166534]"
            />
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[#EEF1EA] self-start">
            <button
              type="button"
              onClick={() => setSortBy('popular')}
              className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                sortBy === 'popular' ? 'bg-white text-[#166534] shadow-sm' : 'text-[#3B4C40]'
              }`}
            >
              {t.blogsSortPopular}
            </button>
            <button
              type="button"
              onClick={() => setSortBy('latest')}
              className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                sortBy === 'latest' ? 'bg-white text-[#166534] shadow-sm' : 'text-[#3B4C40]'
              }`}
            >
              {t.blogsSortLatest}
            </button>
          </div>
        </div>

        {/* 12 Category Filter Row */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setActiveArticleId(null);
            }}
            className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#166534] text-white'
                : 'bg-[#FAF9F5] border border-[#DCE2D7] text-[#3B4C40] hover:bg-[#EEF1EA]'
            }`}
          >
            {t.blogsAllCategories}
          </button>
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setActiveArticleId(null);
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#166534] text-white'
                  : 'bg-[#FAF9F5] border border-[#DCE2D7] text-[#3B4C40] hover:bg-[#EEF1EA]'
              }`}
            >
              {BLOG_CATEGORY_LABELS[cat][language]}
            </button>
          ))}
        </div>

        {/* Full Article Reader OR Cards Grid */}
        {activeArticle ? (
          <div className="space-y-8">
            <article className="bg-[#FAF9F5] border border-[#DCE2D7] rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveArticleId(null)}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg bg-white border border-[#CED6C8] text-xs font-semibold text-[#18291E] hover:bg-[#EEF1EA] flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t.blogsAllCategories}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleShare(activeArticle)}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-[#166534] text-white text-xs font-semibold hover:bg-[#14532D] flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedId === activeArticle.articleId ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{t.blogsCopiedMsg}</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{t.blogsShareBtn}</span>
                    </>
                  )}
                </button>
              </div>

              {(() => {
                const disp = resolveDisplay(activeArticle);
                return (
                  <div className="space-y-4">
                    <p className="text-xs text-[#4E5D52]">
                      {BLOG_CATEGORY_LABELS[activeArticle.category][language]} ·{' '}
                      {activeArticle.publishedDate || '2026'} · {activeArticle.readTimeMinutes} min read
                    </p>
                    <h3 className="text-2xl font-bold text-[#18291E] leading-snug">{disp.title}</h3>
                    <p className="text-sm font-medium text-[#3B4C40]">{disp.summary}</p>
                    <div className="pt-4 border-t border-[#DCE2D7] text-sm sm:text-base text-[#18291E] leading-relaxed whitespace-pre-line">
                      {disp.content}
                    </div>
                    <div className="pt-4 border-t border-[#DCE2D7] flex flex-wrap items-center justify-between gap-3 text-xs text-[#4E5D52]">
                      <span>Source Attribution: {activeArticle.sourceAttribution}</span>
                      {activeArticle.sourceUrl && (
                        <a
                          href={activeArticle.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#166534] font-semibold hover:underline flex items-center gap-1"
                        >
                          <span>Official Reference</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })()}
            </article>

            {/* Related Articles */}
            {relatedArticles.length > 0 && (
              <div className="space-y-4">
                <h4 className="text-base font-bold text-[#18291E]">{t.blogsRelatedTitle}</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {relatedArticles.map((rel) => {
                    const disp = resolveDisplay(rel);
                    return (
                      <button
                        key={rel.articleId}
                        type="button"
                        onClick={() => setActiveArticleId(rel.articleId)}
                        className="text-left bg-[#FAF9F5] border border-[#DCE2D7] rounded-2xl p-4 hover:border-[#166534] transition-colors space-y-2 cursor-pointer"
                      >
                        <p className="text-xs text-[#4E5D52]">
                          {BLOG_CATEGORY_LABELS[rel.category][language]} · {rel.readTimeMinutes} min
                        </p>
                        <p className="text-sm font-bold text-[#18291E] line-clamp-2">{disp.title}</p>
                        <p className="text-xs text-[#4E5D52] line-clamp-2">{disp.summary}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((art) => {
              const disp = resolveDisplay(art);
              return (
                <article
                  key={art.articleId}
                  className="bg-[#FAF9F5] border border-[#DCE2D7] rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <p className="text-xs text-[#4E5D52] flex flex-wrap items-center gap-x-2">
                      <span className="font-semibold text-[#166534]">
                        {BLOG_CATEGORY_LABELS[art.category][language]}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {art.readTimeMinutes} min
                      </span>
                      {art.publishedDate && (
                        <>
                          <span>·</span>
                          <span>{art.publishedDate}</span>
                        </>
                      )}
                    </p>
                    <h3 className="text-base font-bold text-[#18291E] leading-snug">{disp.title}</h3>
                    <p className="text-xs text-[#3B4C40] leading-relaxed">{disp.summary}</p>
                  </div>

                  <div className="pt-3 border-t border-[#E3E6DE] space-y-3">
                    <p className="text-[11px] text-[#4E5D52] truncate">{art.sourceAttribution}</p>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveArticleId(art.articleId)}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-[#166534] text-white text-xs font-semibold hover:bg-[#14532D] transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Read Article</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleShare(art)}
                        aria-label={t.blogsShareBtn}
                        className="min-h-[40px] px-3 py-2 rounded-xl border border-[#CED6C8] bg-white text-xs font-medium text-[#3B4C40] hover:bg-[#EEF1EA] flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedId === art.articleId ? (
                          <Check className="w-3.5 h-3.5 text-[#166534]" />
                        ) : (
                          <Share2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
