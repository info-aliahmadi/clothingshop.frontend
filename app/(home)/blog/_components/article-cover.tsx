'use client';

import {useState} from 'react';
import {BookOpen} from 'lucide-react';
import ArticleModel from '@root/app/dashboard/(cms)/_types/Article/ArticleMode';
import {resolveArticleImageUrl} from '@(home)/_lib/article';
import {cn} from '@(home)/_lib/utils';

const COVER_THEMES = [
  {
    bg: 'from-[#EFF6FF] via-[#DBEAFE] to-[#E0F2FE] dark:from-[#0F172A] dark:via-[#1E293B] dark:to-[#172554]',
    shapeA: 'text-[#2563EB]/15 dark:text-[#60A5FA]/15',
    shapeB: 'text-[#00A99D]/20 dark:text-[#2DD4BF]/20',
    badge: 'bg-[#2563EB]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/20 dark:text-[#93C5FD]',
  },
  {
    bg: 'from-[#F0FDFA] via-[#CCFBF1] to-[#E0F2FE] dark:from-[#0F172A] dark:via-[#134E4A]/50 dark:to-[#1E293B]',
    shapeA: 'text-[#00A99D]/18 dark:text-[#2DD4BF]/18',
    shapeB: 'text-[#7667D7]/18 dark:text-[#A78BFA]/18',
    badge: 'bg-[#00A99D]/12 text-[#0F766E] dark:bg-[#14B8A6]/20 dark:text-[#5EEAD4]',
  },
  {
    bg: 'from-[#F5F3FF] via-[#EDE9FE] to-[#DBEAFE] dark:from-[#0F172A] dark:via-[#2E1065]/40 dark:to-[#1E293B]',
    shapeA: 'text-[#7667D7]/18 dark:text-[#A78BFA]/18',
    shapeB: 'text-[#EFB310]/22 dark:text-[#FBBF24]/18',
    badge: 'bg-[#7667D7]/12 text-[#5B21B6] dark:bg-[#9589E8]/20 dark:text-[#C4B5FD]',
  },
  {
    bg: 'from-[#FFFBEB] via-[#FEF3C7] to-[#E0F2FE] dark:from-[#0F172A] dark:via-[#451A03]/35 dark:to-[#1E293B]',
    shapeA: 'text-[#D97706]/16 dark:text-[#FBBF24]/16',
    shapeB: 'text-[#2563EB]/16 dark:text-[#60A5FA]/16',
    badge: 'bg-[#D97706]/12 text-[#92400E] dark:bg-[#FBBF24]/20 dark:text-[#FDE68A]',
  },
] as const;

interface ArticleCoverProps {
  article: Pick<
    ArticleModel,
    'id' | 'subject' | 'previewImage' | 'previewImageUrl' | 'topics'
  >;
  thumbnail?: boolean;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

export function ArticleCover({
  article,
  thumbnail = false,
  priority = false,
  className,
  imgClassName,
}: ArticleCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedSrc = resolveArticleImageUrl(article, thumbnail);
  const showImage = Boolean(resolvedSrc) && !imgFailed;
  const theme = COVER_THEMES[Math.abs(article.id || 0) % COVER_THEMES.length];
  const primaryTopic = article.topics?.[0];

  if (showImage && resolvedSrc) {
    return (
      <div
        className={cn(
          'relative overflow-hidden bg-ecommerce-surface-hover',
          className,
        )}>
        <img
          src={resolvedSrc}
          alt={article.previewImage?.alt || article.subject}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onError={() => setImgFailed(true)}
          className={cn(
            'h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]',
            imgClassName,
          )}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-gradient-to-br flex flex-col justify-between p-5 select-none',
        theme.bg,
        className,
      )}>
      {/* Shirt and button silhouettes */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 160"
        className={cn(
          'pointer-events-none absolute -end-6 -bottom-6 h-40 w-60 transition-transform duration-500 ease-out group-hover:scale-105',
          theme.shapeA,
        )}>
        <path fill="currentColor" d="M92 44l35-17q18 26 36 0l35 17-13 30-15-6v69h-50V68l-15 6z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        className={cn(
          'pointer-events-none absolute -start-4 -top-4 h-28 w-28',
          theme.shapeB,
        )}>
        <path fill="currentColor" fillRule="evenodd" d="M60 14a46 46 0 1 0 0 92 46 46 0 1 0 0-92M46 54a6 6 0 1 0 0 12 6 6 0 1 0 0-12M74 54a6 6 0 1 0 0 12 6 6 0 1 0 0-12" />
      </svg>

      <div className="relative z-10 flex items-center justify-between">
        {primaryTopic ? (
          <span
            className={cn(
              'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
              theme.badge,
            )}>
            {primaryTopic}
          </span>
        ) : (
          <span />
        )}
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/70 dark:bg-slate-900/60 text-ecommerce-text-primary shadow-xs">
          <BookOpen size={15} />
        </span>
      </div>

      <p className="relative z-10 line-clamp-2 text-sm font-bold text-ecommerce-text-primary/85 leading-snug">
        {article.subject}
      </p>
    </div>
  );
}
