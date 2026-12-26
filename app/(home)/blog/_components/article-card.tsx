'use client';

import Link from 'next/link';
import {useLocale, useTranslations} from 'next-intl';
import {Clock, Eye, Pin, User as UserIcon} from 'lucide-react';
import ArticleModel from '@root/app/dashboard/(cms)/_types/Article/ArticleMode';
import {
  articlePath,
  estimateReadingMinutes,
  extractArticleExcerpt,
  formatArticleDate,
  resolveAuthorAvatarUrl,
} from '@(home)/_lib/article';
import {ArticleCover} from './article-cover';

interface ArticleCardProps {
  article: ArticleModel;
}

export function ArticleCard({article}: ArticleCardProps) {
  const t = useTranslations('homepage.blog');
  const locale = useLocale();

  const href = articlePath(article);
  const excerpt = extractArticleExcerpt(article.body, 145);
  const readingMinutes = estimateReadingMinutes(article.body);
  const dateLabel = formatArticleDate(
    article.publishDate || article.registerDate,
    locale,
  );
  const authorName =
    article.writer?.name?.trim() ||
    article.writer?.userName?.trim() ||
    t('editorialTeam');
  const avatarUrl = resolveAuthorAvatarUrl(article.writer?.avatar);
  const primaryTopic = article.topics?.[0];

  return (
    <article className="group flex flex-col rounded-2xl bg-ecommerce-surface border border-ecommerce-border overflow-hidden card-lift h-full">
      <Link href={href} className="relative block aspect-[16/10] overflow-hidden">
        <ArticleCover
          article={article}
          thumbnail
          className="h-full w-full"
        />
        {article.isPinned ? (
          <span className="absolute top-3 start-3 z-20 inline-flex items-center gap-1 rounded-full bg-amber-400/95 text-slate-950 px-2.5 py-1 text-[11px] font-bold shadow-xs">
            <Pin size={11} className="fill-current" />
            {t('pinnedBadge')}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          {primaryTopic ? (
            <Link
              href={`/blog?topic=${encodeURIComponent(primaryTopic)}`}
              className="inline-flex items-center rounded-full bg-ecommerce-teal/10 text-ecommerce-teal hover:bg-ecommerce-teal/20 transition-colors px-2.5 py-0.5 text-xs font-semibold">
              {primaryTopic}
            </Link>
          ) : null}
          <span className="inline-flex items-center gap-1 text-xs text-ecommerce-text-muted">
            <Clock size={12} />
            {t('readingTime', {minutes: readingMinutes})}
          </span>
          {article.viewCount !== undefined && article.viewCount > 0 ? (
            <span className="inline-flex items-center gap-1 text-xs text-ecommerce-text-muted">
              <Eye size={12} />
              <span className="tabular-nums">{article.viewCount.toLocaleString()}</span>
            </span>
          ) : null}
        </div>

        <h3 className="text-base sm:text-lg font-bold text-ecommerce-text-primary leading-snug mb-2 group-hover:text-primary transition-colors line-clamp-2">
          <Link href={href}>{article.subject}</Link>
        </h3>

        {excerpt ? (
          <p className="text-sm text-ecommerce-text-secondary leading-relaxed line-clamp-2 mb-4">
            {excerpt}
          </p>
        ) : (
          <div className="mb-4" />
        )}

        <div className="mt-auto pt-3.5 border-t border-ecommerce-border/70 flex items-center justify-between gap-3 text-xs text-ecommerce-text-muted">
          <div className="flex items-center gap-2 min-w-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={authorName}
                className="h-6 w-6 rounded-full object-cover border border-ecommerce-border shrink-0"
              />
            ) : (
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                <UserIcon size={12} />
              </span>
            )}
            <span className="font-medium text-ecommerce-text-secondary truncate">
              {authorName}
            </span>
          </div>

          {dateLabel ? (
            <time className="shrink-0 tabular-nums">{dateLabel}</time>
          ) : null}
        </div>
      </div>
    </article>
  );
}
