'use client';

import Link from 'next/link';
import {useQuery} from '@tanstack/react-query';
import {useLocale, useTranslations} from 'next-intl';
import {ArrowRight, BookOpen, Clock, Pin} from 'lucide-react';
import HomePageService from '@(home)/_services/HomePageService';
import {
  articlePath,
  estimateReadingMinutes,
  extractArticleExcerpt,
  formatArticleDate,
} from '@(home)/_lib/article';
import {cn} from '@(home)/_lib/utils';
import {ArticleCover} from '@(home)/blog/_components/article-cover';

const homePageService = new HomePageService();

export function BlogShowcaseSection() {
  const t = useTranslations('homepage.blog');
  const locale = useLocale();

  const {data: articles = []} = useQuery({
    queryKey: ['homepage', 'blog-showcase'],
    queryFn: async () => {
      const res = await homePageService.getArticlesList({
        pageIndex: 1,
        pageSize: 4,
      });
      return res.succeeded ? (res.data?.items ?? []) : [];
    },
    staleTime: 3 * 60_000,
  });

  if (articles.length === 0) return null;

  const [lead, ...secondary] = articles;
  const hasSecondary = secondary.length > 0;
  const leadHref = articlePath(lead);
  const leadExcerpt = extractArticleExcerpt(lead.body, 210);
  const leadMinutes = estimateReadingMinutes(lead.body);
  const leadDate = formatArticleDate(
    lead.publishDate || lead.registerDate,
    locale,
  );
  const leadTopic = lead.topics?.[0];

  return (
    <section className="py-14 sm:py-18 bg-ecommerce-surface dark:bg-ecommerce-surface relative overflow-hidden border-t border-ecommerce-border/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-ecommerce-teal/12 text-ecommerce-teal px-3 py-1 text-xs font-bold mb-3">
              <BookOpen size={13} />
              <span>{t('homeBadge')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ecommerce-text-primary tracking-tight">
              {t('homeTitle')}
            </h2>
            <p className="text-sm text-ecommerce-text-muted mt-1 max-w-xl">
              {t('homeSubtitle')}
            </p>
          </div>

          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-ecommerce-border bg-background hover:border-primary/40 px-4 py-2.5 text-xs sm:text-sm font-bold text-ecommerce-text-primary transition-colors">
            {t('viewAllArticles')}
            <ArrowRight size={15} className="rtl:rotate-180" />
          </Link>
        </div>

        {/* Asymmetric Editorial Spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Lead Story */}
          <article
            className={cn(
              'group rounded-3xl border border-ecommerce-border bg-background overflow-hidden flex flex-col card-lift',
              hasSecondary ? 'lg:col-span-7' : 'lg:col-span-12 lg:grid lg:grid-cols-12',
            )}>
            <Link
              href={leadHref}
              className={cn(
                'relative block overflow-hidden',
                hasSecondary
                  ? 'aspect-[16/9]'
                  : 'aspect-[16/9] lg:col-span-7 lg:aspect-auto lg:min-h-[320px]',
              )}>
              <ArticleCover article={lead} className="h-full w-full" />
              {lead.isPinned ? (
                <span className="absolute top-3.5 start-3.5 z-20 inline-flex items-center gap-1 rounded-full bg-amber-400/95 text-slate-950 px-3 py-1 text-xs font-bold shadow-xs">
                  <Pin size={11} className="fill-current" />
                  {t('pinnedBadge')}
                </span>
              ) : null}
            </Link>

            <div
              className={cn(
                'p-6 sm:p-7 flex flex-1 flex-col justify-between',
                !hasSecondary && 'lg:col-span-5',
              )}>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  {leadTopic ? (
                    <Link
                      href={`/blog?topic=${encodeURIComponent(leadTopic)}`}
                      className="inline-flex items-center rounded-full bg-ecommerce-teal/12 text-ecommerce-teal hover:bg-ecommerce-teal/20 transition-colors px-2.5 py-0.5 text-xs font-semibold">
                      {leadTopic}
                    </Link>
                  ) : null}
                  <span className="inline-flex items-center gap-1 text-xs text-ecommerce-text-muted">
                    <Clock size={12} />
                    {t('readingTime', {minutes: leadMinutes})}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold text-ecommerce-text-primary leading-snug mb-2.5 group-hover:text-primary transition-colors">
                  <Link href={leadHref}>{lead.subject}</Link>
                </h3>

                {leadExcerpt ? (
                  <p className="text-sm text-ecommerce-text-secondary leading-relaxed line-clamp-3 mb-5">
                    {leadExcerpt}
                  </p>
                ) : null}
              </div>

              <div className="pt-4 border-t border-ecommerce-border flex items-center justify-between gap-3 text-xs text-ecommerce-text-muted">
                <span>{leadDate}</span>
                <Link
                  href={leadHref}
                  className="inline-flex items-center gap-1.5 font-bold text-primary hover:text-primary/80 transition-colors">
                  {t('readArticle')}
                  <ArrowRight size={14} className="rtl:rotate-180" />
                </Link>
              </div>
            </div>
          </article>

          {/* Secondary Editorial Stack */}
          {hasSecondary ? (
            <div className="lg:col-span-5 flex flex-col gap-4">
              {secondary.map((item) => {
                const href = articlePath(item);
                const topic = item.topics?.[0];
                const mins = estimateReadingMinutes(item.body);
                const date = formatArticleDate(
                  item.publishDate || item.registerDate,
                  locale,
                );

                return (
                  <article
                    key={item.id}
                    className="group flex-1 rounded-2xl border border-ecommerce-border bg-background p-4 flex items-center gap-4 card-lift">
                    <Link
                      href={href}
                      className="relative h-24 w-28 sm:h-26 sm:w-32 rounded-xl overflow-hidden shrink-0">
                      <ArticleCover
                        article={item}
                        thumbnail
                        className="h-full w-full p-2.5"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        {topic ? (
                          <Link
                            href={`/blog?topic=${encodeURIComponent(topic)}`}
                            className="text-[11px] font-bold text-ecommerce-teal hover:underline">
                            {topic}
                          </Link>
                        ) : null}
                        <span className="inline-flex items-center gap-1 text-[11px] text-ecommerce-text-muted">
                          <Clock size={11} />
                          {t('readingTime', {minutes: mins})}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-ecommerce-text-primary leading-snug line-clamp-2 group-hover:text-primary transition-colors mb-1.5">
                        <Link href={href}>{item.subject}</Link>
                      </h3>

                      {date ? (
                        <time className="block text-xs text-ecommerce-text-muted">
                          {date}
                        </time>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
