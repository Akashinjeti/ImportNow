import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { BLOG_ARTICLES, BLOG_CATEGORIES, BlogCategory } from '../data/blog';
import { ChinaFlag, IndiaFlag } from '../components/Flags';
import { renderBlogCoverIcon } from './HomePage';

/**
 * Searchable and category-filterable Import Guides Blog Directory (/blog).
 */
export const BlogPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<BlogCategory>('All');

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOG_ARTICLES.filter((article) => {
      const matchesCat = activeCategory === 'All' || article.category === activeCategory;
      const matchesQuery =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [query, activeCategory]);

  return (
    <main className="bg-white min-h-[70vh]">
      <section className="pt-14 pb-12 bg-[#F8F9FA] border-b border-[#E4E4E7]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-4">
            <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
            <span>Import guides</span>
          </div>
          <h1 className="text-[40px] sm:text-[52px] font-extrabold leading-[1.06] text-[#111113] max-w-[740px]">
            Learn before you import from China to India.
          </h1>
          <p className="mt-4 text-[16.5px] text-[#52525B] max-w-[620px]">
            Step-by-step sourcing handbooks, Chinese wholesale hub breakdowns, landed cost rules,
            and Canton Fair planning guides written by our Shanghai and Hyderabad teams.
          </p>

          {/* Search + Category Filter Controls */}
          <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 flex-wrap" role="tablist" aria-label="Filter articles by category">
              {BLOG_CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full px-4 py-2 text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#111113] text-white'
                        : 'bg-white text-[#52525B] border border-[#E4E4E7] hover:border-[#111113] hover:text-[#111113]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-[320px]">
              <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="blog-search" className="sr-only">
                Search import guides
              </label>
              <input
                id="blog-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Foshan, EV, IEC, Canton Fair..."
                className="w-full h-11 rounded-full bg-white border border-[#D4D4D8] pl-10 pr-9 text-[14px] text-[#111113] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#111113]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#111113] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-14 sm:py-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="text-[13px] font-medium text-[#71717A] mb-6 tabular-nums">
            Showing {filteredArticles.length} of {BLOG_ARTICLES.length} guides
          </div>

          {filteredArticles.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E4E7] bg-[#F8F9FA] p-12 text-center space-y-4">
              <div className="text-[18px] font-bold text-[#111113]">
                No guides matched &ldquo;{query}&rdquo;
              </div>
              <p className="text-[14.5px] text-[#52525B]">
                Try a different keyword or reset the category filter to view all 5 import guides.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveCategory('All');
                }}
                className="inline-flex items-center rounded-full bg-[#111113] text-white text-[14px] font-semibold px-5 py-2.5 cursor-pointer hover:bg-[#27272A]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredArticles.map((article) => (
                <article
                  key={article.slug}
                  className="group rounded-[22px] bg-white border border-[#E4E4E7] overflow-hidden shadow-[0_4px_18px_rgba(0,0,0,0.03)] hover:shadow-[0_16px_38px_rgba(17,17,19,0.08)] transition-all flex flex-col"
                >
                  <Link
                    to={`/blog/${article.slug}`}
                    className={`relative h-[196px] bg-gradient-to-br ${article.coverGradient} p-6 flex flex-col justify-between`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-block rounded-full bg-white px-3 py-1 text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#111113]">
                        {article.category}
                      </span>
                      <div className="inline-flex items-center gap-1.5">
                        <ChinaFlag className="w-4 h-2.5" />
                        <span className="text-white/70 text-[11px]" aria-hidden="true">→</span>
                        <IndiaFlag className="w-4 h-2.5" />
                      </div>
                    </div>

                    <div className="flex items-end justify-between gap-4">
                      <div className="text-[16px] font-extrabold text-white leading-snug line-clamp-3">
                        {article.shortCoverTitle}
                      </div>
                      {renderBlogCoverIcon(article.coverIcon)}
                    </div>
                  </Link>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h2 className="text-[19px] font-extrabold text-[#111113] leading-snug group-hover:text-[#E02424] transition-colors">
                        <Link to={`/blog/${article.slug}`}>{article.title}</Link>
                      </h2>
                      <div className="mt-2.5 text-[12.5px] text-[#71717A] flex items-center gap-2">
                        <span>{article.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readTime}</span>
                      </div>
                      <p className="mt-3 text-[14px] leading-relaxed text-[#52525B]">
                        {article.excerpt}
                      </p>
                    </div>

                    <div className="mt-6">
                      <Link
                        to={`/blog/${article.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#111113] hover:bg-[#E02424] text-white text-[13px] font-semibold px-5 py-2.5 transition-colors"
                      >
                        <span>Read more</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
};
