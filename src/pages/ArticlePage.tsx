import React from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { BLOG_ARTICLES, getArticleBySlug } from '../data/blog';
import { ChinaFlag, IndiaFlag } from '../components/Flags';
import { renderBlogCoverIcon } from './HomePage';

/**
 * Dynamic Article Reader supporting both `/blog/:slug` and `/article?slug=...`.
 * Displays Key Takeaways box, full structured sections, Related Guides, and Sourcing CTA.
 */
export const ArticlePage: React.FC = () => {
  const { slug: paramSlug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const querySlug = searchParams.get('slug') || undefined;

  const resolvedSlug = paramSlug || querySlug || BLOG_ARTICLES[0].slug;
  const article = getArticleBySlug(resolvedSlug) || BLOG_ARTICLES[0];
  const relatedArticles = BLOG_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <main className="bg-white">
      {/* Article Header Cover */}
      <section className={`bg-gradient-to-br ${article.coverGradient} text-white py-14 sm:py-20`}>
        <div className="max-w-[920px] mx-auto px-5 sm:px-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-white/80 hover:text-white mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to all import guides</span>
          </Link>

          <div className="flex items-center gap-3 flex-wrap mb-4">
            <span className="inline-block rounded-full bg-white text-[#111113] text-[11px] font-extrabold uppercase tracking-[0.08em] px-3.5 py-1">
              {article.category}
            </span>
            <div className="inline-flex items-center gap-2 text-[13px] text-white/80">
              <ChinaFlag className="w-4 h-2.5" />
              <span aria-hidden="true">→</span>
              <IndiaFlag className="w-4 h-2.5" />
              <span aria-hidden="true">·</span>
              <span>{article.date}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {article.readTime}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <h1 className="text-[32px] sm:text-[46px] font-extrabold leading-[1.08] text-white">
              {article.title}
            </h1>
            <div className="hidden sm:block opacity-90">{renderBlogCoverIcon(article.coverIcon)}</div>
          </div>

          <p className="mt-5 text-[17px] leading-relaxed text-white/85 max-w-[740px]">
            {article.excerpt}
          </p>
        </div>
      </section>

      {/* Structured Article Body */}
      <article className="py-12 sm:py-16">
        <div className="max-w-[820px] mx-auto px-5 sm:px-8">
          {/* Key Takeaways Box */}
          <div className="rounded-[22px] bg-[#F8F9FA] border border-[#E4E4E7] p-6 sm:p-8 mb-12">
            <div className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#E02424] mb-4">
              Key Takeaways
            </div>
            <ul className="space-y-3">
              {article.takeaways.map((point) => (
                <li key={point} className="flex items-start gap-3 text-[15px] leading-relaxed text-[#111113]">
                  <CheckCircle2 className="w-5 h-5 text-[#E02424] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Full Article Sections */}
          <div className="space-y-10">
            {article.sections.map((section) => (
              <section key={section.heading} className="space-y-4">
                <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#111113] leading-snug">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-[16px] leading-[1.75] text-[#3F3F46]">
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="space-y-2.5 pt-1 pl-1">
                    {section.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-3 text-[15.5px] leading-relaxed text-[#111113]">
                        <span className="w-2 h-2 rounded-full bg-[#E02424] mt-2.5 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* Sourcing CTA Box */}
          <div className="mt-14 rounded-[24px] bg-[#0A0A0B] text-white p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#E02424] mb-2">
                Direct Factory Sourcing
              </div>
              <h3 className="text-[24px] font-extrabold leading-snug">
                Want exact landed pricing for your product?
              </h3>
              <p className="mt-1.5 text-[14.5px] text-[#A1A1AA]">
                Use our interactive INR cost estimator or request a free quote from our Shanghai team.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/services#cost-estimator"
                className="inline-flex items-center rounded-full bg-white text-[#111113] hover:bg-[#F4F4F5] text-[14px] font-semibold px-5 py-3 transition-colors whitespace-nowrap"
              >
                Cost Estimator
              </Link>
              <Link
                to="/#contact"
                className="inline-flex items-center rounded-full bg-[#E02424] hover:bg-[#B91C1C] text-white text-[14px] font-semibold px-5 py-3 transition-colors whitespace-nowrap"
              >
                Get free quote →
              </Link>
            </div>
          </div>
        </div>
      </article>

      {/* Related Guides */}
      <section className="py-16 bg-[#F8F9FA] border-t border-[#E4E4E7]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex items-center justify-between gap-4 mb-8">
            <h2 className="text-[26px] sm:text-[32px] font-extrabold text-[#111113]">
              Related import guides
            </h2>
            <Link
              to="/blog"
              className="text-[14px] font-semibold text-[#E02424] hover:text-[#B91C1C] whitespace-nowrap"
            >
              All articles →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.slug}
                to={`/blog/${rel.slug}`}
                className="rounded-2xl bg-white border border-[#E4E4E7] p-6 hover:border-[#111113] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#E02424] mb-2">
                    {rel.category}
                  </div>
                  <h3 className="text-[18px] font-extrabold text-[#111113] leading-snug mb-2">
                    {rel.title}
                  </h3>
                  <p className="text-[13.5px] text-[#52525B] line-clamp-2">{rel.excerpt}</p>
                </div>
                <div className="mt-4 text-[13px] font-bold text-[#111113]">Read guide →</div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
