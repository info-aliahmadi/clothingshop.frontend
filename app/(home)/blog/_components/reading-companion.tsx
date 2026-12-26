'use client';

import {useCallback, useEffect, useState} from 'react';
import Link from 'next/link';
import {useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {
  Check,
  ChevronDown,
  Compass,
  Copy,
  ListTree,
  Send,
  Share2,
} from 'lucide-react';
import type {ArticleTocItem} from '@(home)/_lib/article';
import {cn} from '@(home)/_lib/utils';

export function ReadingProgressBar({targetId}: {targetId: string}) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;

    const compute = () => {
      const el = document.getElementById(targetId);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const totalScrollable = Math.max(1, el.offsetHeight - viewportHeight * 0.55);
      const scrolled = Math.min(
        totalScrollable,
        Math.max(0, -rect.top + viewportHeight * 0.2),
      );
      setProgress(Math.round((scrolled / totalScrollable) * 100));
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onScroll, {passive: true});
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [targetId]);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-50 h-[3px] bg-transparent pointer-events-none">
      <div
        className="h-full bg-gradient-to-r from-ecommerce-teal via-primary to-ecommerce-purple transition-[width] duration-150 ease-out"
        style={{width: `${progress}%`}}
      />
    </div>
  );
}

export function ArticleMobileToc({toc}: {toc: ArticleTocItem[]}) {
  const t = useTranslations('homepage.blog');
  const [open, setOpen] = useState(false);

  if (toc.length < 2) return null;

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
      setOpen(false);
    }
  };

  return (
    <div className="lg:hidden mb-7 rounded-2xl border border-ecommerce-border bg-ecommerce-surface overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-4 py-3.5 text-sm font-bold text-ecommerce-text-primary">
        <span className="inline-flex items-center gap-2">
          <ListTree size={16} className="text-ecommerce-teal" />
          {t('tocTitle')}
        </span>
        <ChevronDown
          size={16}
          className={cn(
            'text-ecommerce-text-muted transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </button>

      {open ? (
        <nav className="px-4 pb-4 pt-1 border-t border-ecommerce-border/70 space-y-1">
          {toc.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToHeading(item.id)}
              className={cn(
                'block w-full text-start rounded-lg py-1.5 px-2.5 text-sm text-ecommerce-text-secondary hover:bg-ecommerce-surface-hover hover:text-primary transition-colors',
                item.level === 3 && 'ps-6 text-xs',
              )}>
              {item.text}
            </button>
          ))}
        </nav>
      ) : null}
    </div>
  );
}

export function ArticleSidebarCompanion({
  toc,
  title,
  shareUrl,
  targetId,
  className,
}: {
  toc: ArticleTocItem[];
  title: string;
  shareUrl: string;
  targetId: string;
  className?: string;
}) {
  const t = useTranslations('homepage.blog');
  const [activeId, setActiveId] = useState<string>(toc[0]?.id ?? '');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (toc.length === 0) return;

    const elements = toc
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {rootMargin: '-96px 0px -65% 0px', threshold: [0, 1]},
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [toc]);

  useEffect(() => {
    let raf = 0;
    const updateProgress = () => {
      const el = document.getElementById(targetId);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const total = Math.max(1, el.offsetHeight - viewportHeight * 0.55);
      const scrolled = Math.min(total, Math.max(0, -rect.top + viewportHeight * 0.2));
      setProgress(Math.round((scrolled / total) * 100));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [targetId]);

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      setActiveId(id);
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  return (
    <aside
      className={cn(
        'space-y-5 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:scrollbar-thin pe-1',
        className,
      )}>
      {/* Table of Contents (when article contains headings) */}
      {toc.length >= 2 ? (
        <div className="rounded-2xl border border-ecommerce-border bg-ecommerce-surface p-5">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2 text-sm font-bold text-ecommerce-text-primary">
              <ListTree size={16} className="text-ecommerce-teal" />
              <span>{t('tocTitle')}</span>
            </div>
            <span className="rounded-full bg-ecommerce-surface-hover px-2.5 py-0.5 text-[11px] font-semibold text-ecommerce-text-muted tabular-nums">
              {t('readingProgress', {percent: progress})}
            </span>
          </div>

          <nav className="space-y-1 max-h-[46vh] overflow-y-auto scrollbar-thin pe-1">
            {toc.map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToHeading(item.id)}
                  className={cn(
                    'relative block w-full text-start rounded-xl py-1.5 px-3 text-xs sm:text-[13px] leading-snug transition-colors',
                    item.level === 3 && 'ps-6',
                    isActive
                      ? 'bg-primary/10 text-primary font-bold'
                      : 'text-ecommerce-text-secondary hover:bg-ecommerce-surface-hover hover:text-ecommerce-text-primary font-medium',
                  )}>
                  {isActive ? (
                    <span className="absolute start-0 top-1.5 bottom-1.5 w-1 rounded-full bg-primary" />
                  ) : null}
                  {item.text}
                </button>
              );
            })}
          </nav>
        </div>
      ) : null}

      {/* Share & Copy Card */}
      <div className="rounded-2xl border border-ecommerce-border bg-ecommerce-surface p-5">
        <div className="text-sm font-bold text-ecommerce-text-primary mb-3">
          {t('shareTitle')}
        </div>
        <ArticleShareButtons title={title} shareUrl={shareUrl} />
      </div>

      {/* Age Guide Discovery Prompt */}
      <div className="rounded-2xl border border-ecommerce-teal/25 bg-gradient-to-br from-ecommerce-teal/[0.08] via-ecommerce-surface to-primary/[0.06] p-5">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-ecommerce-teal/15 text-ecommerce-teal mb-3">
          <Compass size={18} />
        </div>
        <h3 className="text-sm font-bold text-ecommerce-text-primary mb-1.5">
          {t('shopGuidePromptTitle')}
        </h3>
        <p className="text-xs text-ecommerce-text-secondary leading-relaxed mb-4">
          {t('shopGuidePromptBody')}
        </p>
        <Link
          href="/age-guide"
          className="inline-flex w-full items-center justify-center rounded-xl bg-ecommerce-teal text-white px-4 py-2 text-xs font-bold hover:opacity-90 transition-opacity">
          {t('shopGuidePromptCta')}
        </Link>
      </div>
    </aside>
  );
}

export function ArticleShareButtons({
  title,
  shareUrl,
}: {
  title: string;
  shareUrl: string;
}) {
  const t = useTranslations('homepage.blog');
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== 'undefined' && typeof navigator.share === 'function',
    );
  }, []);

  const resolvedUrl =
    typeof window !== 'undefined' ? window.location.href : shareUrl;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(resolvedUrl);
      setCopied(true);
      toast.success(t('linkCopied'));
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  }, [resolvedUrl, t]);

  const handleNativeShare = useCallback(async () => {
    try {
      if (navigator.share) {
        await navigator.share({title, url: resolvedUrl});
      }
    } catch {
      // user cancelled
    }
  }, [resolvedUrl, title]);

  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(
    resolvedUrl,
  )}&text=${encodeURIComponent(title)}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${title} - ${resolvedUrl}`,
  )}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-xl border border-ecommerce-border bg-ecommerce-surface-hover hover:border-primary/40 px-3 py-2 text-xs font-semibold text-ecommerce-text-primary transition-colors">
        {copied ? (
          <Check size={14} className="text-ecommerce-emerald" />
        ) : (
          <Copy size={14} className="text-ecommerce-text-muted" />
        )}
        {copied ? t('linkCopied') : t('copyLink')}
      </button>

      <a
        href={telegramHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-xl border border-ecommerce-border bg-ecommerce-surface-hover hover:border-[#2AABEE]/50 hover:text-[#2AABEE] px-3 py-2 text-xs font-semibold text-ecommerce-text-secondary transition-colors">
        <Send size={13} />
        {t('shareTelegram')}
      </a>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-xl border border-ecommerce-border bg-ecommerce-surface-hover hover:border-[#25D366]/50 hover:text-[#16A34A] px-3 py-2 text-xs font-semibold text-ecommerce-text-secondary transition-colors">
        {t('shareWhatsapp')}
      </a>

      {canNativeShare ? (
        <button
          type="button"
          onClick={handleNativeShare}
          aria-label={t('shareNative')}
          className="inline-flex items-center gap-1.5 rounded-xl border border-ecommerce-border bg-ecommerce-surface-hover hover:border-primary/40 px-3 py-2 text-xs font-semibold text-ecommerce-text-secondary transition-colors">
          <Share2 size={13} />
          {t('shareNative')}
        </button>
      ) : null}
    </div>
  );
}

export function ArticleViewTracker({articleId}: {articleId: number}) {
  useEffect(() => {
    if (!articleId || typeof window === 'undefined') return;
    const sessionKey = `clothingshop_viewed_article_${articleId}`;
    try {
      if (sessionStorage.getItem(sessionKey)) return;
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      // ignore storage errors
    }

    import('@(home)/_services/HomePageService').then(
      ({default: HomePageService}) => {
        const service = new HomePageService();
        service.incrementArticleView(articleId).catch(() => {});
      },
    );
  }, [articleId]);

  return null;
}
