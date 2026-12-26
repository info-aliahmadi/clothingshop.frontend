'use client';

import {useCallback, useEffect, useMemo, useState} from 'react';
import Link from 'next/link';
import {usePathname, useRouter, useSearchParams} from 'next/navigation';
import {useQuery} from '@tanstack/react-query';
import {useLocale, useTranslations} from 'next-intl';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Hash,
  Home,
  Pin,
  Search,
  User as UserIcon,
  X,
} from 'lucide-react';
import HomePageService from '@(home)/_services/HomePageService';
import useDebounce from '@(home)/_hooks/use-debounce';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@(home)/_components/ui/breadcrumb';
import {Header} from '@(home)/_components/ecommerce/header';
import {Footer} from '@(home)/_components/ecommerce/footer';
import {
  articlePath,
  estimateReadingMinutes,
  extractArticleExcerpt,
  formatArticleDate,
  resolveAuthorAvatarUrl,
} from '@(home)/_lib/article';
import {cn} from '@(home)/_lib/utils';
import {ArticleCard} from './article-card';
import {ArticleCover} from './article-cover';
import {BlogGridSkeleton, BlogLeadSkeleton} from './blog-skeleton';

const PAGE_SIZE = 9;
const homePageService = new HomePageService();

export default function BlogClient() {
  const t = useTranslations('homepage.blog');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeTopic = searchParams.get('topic')?.trim() ?? '';
  const activeTag = searchParams.get('tag')?.trim() ?? '';
  const activeSort = searchParams.get('sort')?.trim() === 'popular' ? 'popular' : 'latest';
  const urlQuery = searchParams.get('q')?.trim() ?? '';
  const rawPage = Number.parseInt(searchParams.get('page') ?? '1', 10);
  const currentPage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const [searchText, setSearchText] = useState(urlQuery);
  const debouncedSearch = useDebounce(searchText.trim(), 350);

  useEffect(() => {
    setSearchText(urlQuery);
  }, [urlQuery]);

  const updateUrlParams = useCallback(
    (updates: {
      q?: string | null;
      topic?: string | null;
      tag?: string | null;
      sort?: string | null;
      page?: number | null;
    }) => {
      const next = new URLSearchParams(searchParams.toString());

      const applyParam = (key: string, val?: string | null) => {
        if (val === undefined) return;
        if (!val) next.delete(key);
        else next.set(key, val);
      };

      applyParam('q', updates.q);
      applyParam('topic', updates.topic);
      applyParam('tag', updates.tag);
      applyParam('sort', updates.sort);

      if (updates.page !== undefined) {
        if (!updates.page || updates.page <= 1) next.delete('page');
        else next.set('page', String(updates.page));
      }

      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, {scroll: false});
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    if (debouncedSearch !== urlQuery) {
      updateUrlParams({q: debouncedSearch || null, page: 1});
    }
  }, [debouncedSearch, updateUrlParams, urlQuery]);

  const hasFilters = Boolean(
    debouncedSearch || activeTopic || activeTag || activeSort !== 'latest' || currentPage > 1,
  );
  const hasContentFilters = Boolean(
    debouncedSearch || activeTopic || activeTag || activeSort !== 'latest',
  );

  const {data: topics = []} = useQuery({
    queryKey: ['blog-topics'],
    queryFn: async () => {
      const res = await homePageService.getTopicsList();
      return res.succeeded ? (res.data ?? []) : [];
    },
    staleTime: 5 * 60_000,
  });

  const {data: tags = []} = useQuery({
    queryKey: ['blog-tags'],
    queryFn: async () => {
      const res = await homePageService.getTagsList();
      return res.succeeded ? (res.data ?? []) : [];
    },
    staleTime: 5 * 60_000,
  });

  const {data: topArticle, isLoading: isTopLoading} = useQuery({
    queryKey: ['blog-top-article'],
    queryFn: async () => {
      const res = await homePageService.getTopArticle();
      return res.succeeded ? (res.data ?? null) : null;
    },
    enabled: !hasFilters,
    staleTime: 2 * 60_000,
  });

  const {
    data: articlesPage,
    isLoading: isListLoading,
    isFetching: isListFetching,
  } = useQuery({
    queryKey: [
      'blog-articles',
      {
        searchInput: debouncedSearch,
        categoryName: activeTopic,
        tagName: activeTag,
        pageIndex: currentPage,
        sortBy: activeSort,
      },
    ],
    queryFn: async () => {
      const res = await homePageService.getArticlesList({
        searchInput: debouncedSearch || undefined,
        categoryName: activeTopic || undefined,
        tagName: activeTag || undefined,
        pageIndex: currentPage,
        pageSize: PAGE_SIZE,
        sortBy: activeSort,
      });
      return res.succeeded ? res.data : undefined;
    },
    staleTime: 60_000,
  });

  const allItems = articlesPage?.items ?? [];
  const totalPages = articlesPage?.totalPages ?? 1;
  const totalItems = articlesPage?.totalItems ?? allItems.length;

  const leadArticle = useMemo(() => {
    if (hasFilters) return null;
    return topArticle ?? allItems[0] ?? null;
  }, [allItems, hasFilters, topArticle]);

  const gridArticles = useMemo(() => {
    if (!leadArticle) return allItems;
    return allItems.filter((item) => item.id !== leadArticle.id);
  }, [allItems, leadArticle]);

  const cleanTopics = useMemo(
    () =>
      topics
        .map((topic) => ({...topic, title: topic.title?.trim()}))
        .filter((topic) => Boolean(topic.title)),
    [topics],
  );

  const visibleTags = useMemo(
    () =>
      tags
        .map((tag) => ({...tag, title: tag.title?.trim()}))
        .filter((tag) => Boolean(tag.title))
        .slice(0, 18),
    [tags],
  );

  const isInitialLoading = isListLoading || (!hasFilters && isTopLoading);

  const handleResetFilters = () => {
    setSearchText('');
    router.replace(pathname, {scroll: false});
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) {
      return;
    }
    updateUrlParams({page: nextPage});
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <>
      <Header />
      <div className="min-h-screen flex flex-col pb-20 lg:pb-0 bg-background">
        <main className="flex-1">
          {/* Editorial Masthead */}
          <section className="relative border-b border-ecommerce-border/80 bg-ecommerce-surface/65 backdrop-blur-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-6 sm:pt-10 sm:pb-8">
              <Breadcrumb className="mb-5">
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      href="/"
                      className="inline-flex items-center gap-1.5 text-ecommerce-text-muted hover:text-ecommerce-text-primary text-sm">
                      <Home size={14} />
                      {t('breadcrumbHome')}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="text-sm text-ecommerce-text-primary font-semibold">
                      {t('breadcrumbBlog')}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>

              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-2xl sm:text-4xl font-extrabold text-ecommerce-text-primary tracking-tight">
                      {t('title')}
                    </h1>
                    {!isInitialLoading && totalItems > 0 ? (
                      <span className="inline-flex items-center rounded-full bg-primary/10 text-primary px-3 py-0.5 text-xs font-semibold tabular-nums">
                        {t('articlesCount', {count: totalItems})}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm sm:text-base text-ecommerce-text-secondary leading-relaxed">
                    {t('subtitle')}
                  </p>
                </div>

                {/* Search Input */}
                <div className="relative w-full lg:w-88 shrink-0">
                  <Search
                    size={17}
                    className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-ecommerce-text-muted"
                  />
                  <input
                    type="search"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder={t('searchPlaceholder')}
                    className="h-11 w-full rounded-2xl border border-ecommerce-border bg-ecommerce-surface ps-10 pe-10 text-sm text-ecommerce-text-primary placeholder:text-ecommerce-text-muted focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
                  />
                  {searchText ? (
                    <button
                      type="button"
                      onClick={() => setSearchText('')}
                      aria-label={t('clearSearch')}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-ecommerce-text-muted hover:text-ecommerce-text-primary p-1 rounded-full">
                      <X size={15} />
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Topic Filter Rail & Sort Toggle */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                {cleanTopics.length > 0 ? (
                  <div className="flex items-center gap-2 overflow-x-auto scrollbar-thin pb-1 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => updateUrlParams({topic: null, page: 1})}
                      className={cn(
                        'inline-flex items-center rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors border',
                        !activeTopic
                          ? 'bg-ecommerce-text-primary text-white border-ecommerce-text-primary dark:bg-primary dark:border-primary'
                          : 'bg-ecommerce-surface text-ecommerce-text-secondary border-ecommerce-border hover:border-primary/40 hover:text-ecommerce-text-primary',
                      )}>
                      {t('allTopics')}
                    </button>
                    {cleanTopics.map((topic) => {
                      const selected = activeTopic === topic.title;
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() =>
                            updateUrlParams({
                              topic: selected ? null : topic.title,
                              page: 1,
                            })
                          }
                          className={cn(
                            'inline-flex items-center rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors border',
                            selected
                              ? 'bg-ecommerce-teal text-white border-ecommerce-teal'
                              : 'bg-ecommerce-surface text-ecommerce-text-secondary border-ecommerce-border hover:border-ecommerce-teal/45 hover:text-ecommerce-text-primary',
                          )}>
                          {topic.title}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div />
                )}

                {/* Sort Toggle: Latest vs Most Read */}
                <div className="inline-flex items-center rounded-full p-1 bg-ecommerce-surface border border-ecommerce-border shrink-0">
                  <button
                    type="button"
                    onClick={() => updateUrlParams({sort: null, page: 1})}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                      activeSort === 'latest'
                        ? 'bg-primary text-white shadow-xs'
                        : 'text-ecommerce-text-secondary hover:text-ecommerce-text-primary',
                    )}>
                    <Clock size={12} />
                    {t('sortLatest')}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateUrlParams({sort: 'popular', page: 1})}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                      activeSort === 'popular'
                        ? 'bg-primary text-white shadow-xs'
                        : 'text-ecommerce-text-secondary hover:text-ecommerce-text-primary',
                    )}>
                    <Flame size={12} />
                    {t('sortPopular')}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Main Magazine Content */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            {/* Active Filters Bar */}
            {hasContentFilters ? (
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ecommerce-border bg-ecommerce-surface px-4 py-3">
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                  <span className="font-semibold text-ecommerce-text-secondary">
                    {t('activeFilters')}:
                  </span>
                  {activeTopic ? (
                    <button
                      type="button"
                      onClick={() => updateUrlParams({topic: null, page: 1})}
                      className="inline-flex items-center gap-1.5 rounded-full bg-ecommerce-teal/12 text-ecommerce-teal px-3 py-1 font-semibold hover:bg-ecommerce-teal/20 transition-colors">
                      {activeTopic}
                      <X size={13} />
                    </button>
                  ) : null}
                  {activeTag ? (
                    <button
                      type="button"
                      onClick={() => updateUrlParams({tag: null, page: 1})}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-3 py-1 font-semibold hover:bg-primary/20 transition-colors">
                      #{activeTag}
                      <X size={13} />
                    </button>
                  ) : null}
                  {debouncedSearch ? (
                    <button
                      type="button"
                      onClick={() => setSearchText('')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-ecommerce-surface-hover text-ecommerce-text-primary px-3 py-1 font-medium border border-ecommerce-border">
                      &ldquo;{debouncedSearch}&rdquo;
                      <X size={13} />
                    </button>
                  ) : null}
                  {activeSort === 'popular' ? (
                    <button
                      type="button"
                      onClick={() => updateUrlParams({sort: null, page: 1})}
                      className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/12 text-amber-700 dark:text-amber-400 px-3 py-1 font-semibold hover:bg-amber-500/20 transition-colors">
                      <Flame size={13} />
                      {t('sortPopular')}
                      <X size={13} />
                    </button>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs sm:text-sm font-semibold text-primary hover:text-primary/80 transition-colors">
                  {t('clearAllFilters')}
                </button>
              </div>
            ) : null}

            {isInitialLoading ? (
              <>
                {!hasFilters && <BlogLeadSkeleton />}
                <BlogGridSkeleton count={6} />
              </>
            ) : !leadArticle && allItems.length === 0 ? (
              /* Empty State */
              <div className="rounded-3xl border border-ecommerce-border bg-ecommerce-surface px-6 py-16 text-center max-w-xl mx-auto">
                <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <BookOpen size={26} />
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-ecommerce-text-primary mb-2">
                  {hasContentFilters
                    ? t('emptyTitle')
                    : t('emptyNoArticlesTitle')}
                </h2>
                <p className="text-sm text-ecommerce-text-secondary leading-relaxed mb-6">
                  {hasContentFilters
                    ? t('emptyDescription')
                    : t('emptyNoArticlesDescription')}
                </p>
                {hasContentFilters ? (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold hover:opacity-90 transition-opacity">
                    {t('clearAllFilters')}
                  </button>
                ) : (
                  <Link
                    href="/products"
                    className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold hover:opacity-90 transition-opacity">
                    {t('browseAllProducts')}
                  </Link>
                )}
              </div>
            ) : (
              <div
                className={cn(
                  'transition-opacity duration-200',
                  isListFetching && !isInitialLoading ? 'opacity-70' : 'opacity-100',
                )}>
                {/* Lead / Cover Story (Unfiltered Page 1) */}
                {leadArticle ? (
                  <LeadStoryCard
                    article={leadArticle}
                    locale={locale}
                  />
                ) : null}

                {/* Remaining Articles Grid */}
                {gridArticles.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {gridArticles.map((article) => (
                      <ArticleCard key={article.id} article={article} />
                    ))}
                  </div>
                ) : null}

                {/* Pagination */}
                {totalPages > 1 ? (
                  <nav
                    aria-label="Pagination"
                    className="mt-12 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => handlePageChange(currentPage - 1)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-ecommerce-border bg-ecommerce-surface px-3.5 py-2 text-sm font-semibold text-ecommerce-text-primary disabled:opacity-40 hover:border-primary/40 transition-colors">
                      <ChevronLeft size={16} className="rtl:rotate-180" />
                      {t('prevPage')}
                    </button>

                    <div className="flex items-center gap-1.5 px-2">
                      {buildPageNumbers(currentPage, totalPages).map(
                        (item, idx) =>
                          item === 'ellipsis' ? (
                            <span
                              key={`dots-${idx}`}
                              className="px-2 text-sm text-ecommerce-text-muted">
                              …
                            </span>
                          ) : (
                            <button
                              key={item}
                              type="button"
                              onClick={() => handlePageChange(item)}
                              className={cn(
                                'h-9 min-w-9 rounded-xl px-2.5 text-sm font-bold tabular-nums transition-colors',
                                item === currentPage
                                  ? 'bg-primary text-primary-foreground shadow-xs'
                                  : 'border border-ecommerce-border bg-ecommerce-surface text-ecommerce-text-secondary hover:border-primary/40 hover:text-ecommerce-text-primary',
                              )}>
                              {item}
                            </button>
                          ),
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => handlePageChange(currentPage + 1)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-ecommerce-border bg-ecommerce-surface px-3.5 py-2 text-sm font-semibold text-ecommerce-text-primary disabled:opacity-40 hover:border-primary/40 transition-colors">
                      {t('nextPage')}
                      <ChevronRight size={16} className="rtl:rotate-180" />
                    </button>
                  </nav>
                ) : null}
              </div>
            )}

            {/* Popular Tags Discovery Shelf */}
            {visibleTags.length > 0 ? (
              <section className="mt-14 pt-8 border-t border-ecommerce-border">
                <div className="flex items-center gap-2 mb-4">
                  <Hash size={16} className="text-ecommerce-teal" />
                  <h2 className="text-sm font-bold text-ecommerce-text-primary">
                    {t('popularTags')}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {visibleTags.map((tag) => {
                    const selected = activeTag === tag.title;
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() =>
                          updateUrlParams({
                            tag: selected ? null : tag.title,
                            page: 1,
                          })
                        }
                        className={cn(
                          'inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors border',
                          selected
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-ecommerce-surface text-ecommerce-text-secondary border-ecommerce-border hover:border-primary/40 hover:text-ecommerce-text-primary',
                        )}>
                        <span className="opacity-60">#</span>
                        {tag.title}
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </div>
        </main>
      </div>
      <Footer />
    </>
  );
}

function LeadStoryCard({
  article,
  locale,
}: {
  article: NonNullable<
    Awaited<ReturnType<HomePageService['getTopArticle']>>['data']
  >;
  locale: string;
}) {
  const t = useTranslations('homepage.blog');
  const href = articlePath(article);
  const excerpt = extractArticleExcerpt(article.body, 230);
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
    <article className="group rounded-3xl bg-ecommerce-surface border border-ecommerce-border overflow-hidden grid grid-cols-1 lg:grid-cols-12 mb-10 card-lift">
      <Link
        href={href}
        className="lg:col-span-7 relative block aspect-[16/10] lg:aspect-auto lg:min-h-[360px] overflow-hidden">
        <ArticleCover article={article} priority className="h-full w-full" />
      </Link>

      <div className="lg:col-span-5 p-6 sm:p-8 lg:p-9 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/18 text-amber-700 dark:text-amber-300 px-3 py-1 text-xs font-bold">
              <Pin size={12} className="fill-current" />
              {article.isPinned ? t('pinnedBadge') : t('leadStory')}
            </span>
            {primaryTopic ? (
              <Link
                href={`/blog?topic=${encodeURIComponent(primaryTopic)}`}
                className="inline-flex items-center rounded-full bg-ecommerce-teal/10 text-ecommerce-teal hover:bg-ecommerce-teal/20 transition-colors px-3 py-1 text-xs font-semibold">
                {primaryTopic}
              </Link>
            ) : null}
          </div>

          <h2 className="text-xl sm:text-2xl lg:text-[1.65rem] font-extrabold text-ecommerce-text-primary leading-snug mb-3 group-hover:text-primary transition-colors">
            <Link href={href}>{article.subject}</Link>
          </h2>

          {excerpt ? (
            <p className="text-sm sm:text-base text-ecommerce-text-secondary leading-relaxed line-clamp-3 mb-6">
              {excerpt}
            </p>
          ) : null}
        </div>

        <div className="pt-4 border-t border-ecommerce-border flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={authorName}
                className="h-9 w-9 rounded-full object-cover border border-ecommerce-border shrink-0"
              />
            ) : (
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                <UserIcon size={16} />
              </span>
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold text-ecommerce-text-primary truncate">
                {authorName}
              </div>
              <div className="flex items-center gap-2 text-xs text-ecommerce-text-muted">
                {dateLabel ? <span>{dateLabel}</span> : null}
                {dateLabel ? (
                  <span className="h-3 w-px bg-ecommerce-border" />
                ) : null}
                <span className="inline-flex items-center gap-1">
                  <Clock size={11} />
                  {t('readingTime', {minutes: readingMinutes})}
                </span>
              </div>
            </div>
          </div>

          <Link
            href={href}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground px-4 py-2 text-xs sm:text-sm font-bold transition-colors">
            {t('readArticle')}
            <ArrowRight size={15} className="rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function buildPageNumbers(
  current: number,
  total: number,
): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({length: total}, (_, idx) => idx + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  if (current > 3) pages.push('ellipsis');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (current < total - 2) pages.push('ellipsis');
  pages.push(total);
  return pages;
}
