import {cache} from 'react';
import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound, permanentRedirect} from 'next/navigation';
import {getLocale, getTranslations} from 'next-intl/server';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Eye,
  Hash,
  Home,
  Pin,
  User as UserIcon,
} from 'lucide-react';
import CONFIG from '@root/config';
import ArticleModel from '@root/app/dashboard/(cms)/_types/Article/ArticleMode';
import HomePageService from '@(home)/_services/HomePageService';
import {Header} from '@(home)/_components/ecommerce/header';
import {Footer} from '@(home)/_components/ecommerce/footer';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@(home)/_components/ui/breadcrumb';
import {JsonLd} from '@(home)/_components/seo/json-ld';
import {
  absoluteUrl,
  buildPageMetadata,
  defaultOgImage,
  stripHtml,
  truncateText,
} from '@(home)/_lib/seo';
import {
  articlePath,
  estimateReadingMinutes,
  formatArticleDate,
  prepareArticleHtmlAndToc,
  resolveArticleImageUrl,
  resolveAuthorAvatarUrl,
} from '@(home)/_lib/article';
import {ArticleCover} from '../../_components/article-cover';
import {ArticleCard} from '../../_components/article-card';
import {
  ArticleMobileToc,
  ArticleShareButtons,
  ArticleSidebarCompanion,
  ArticleViewTracker,
  ReadingProgressBar,
} from '../../_components/reading-companion';
import {ArticleRelatedProducts} from '../../_components/article-related-products';

type RouteParams = Promise<{
  id: string;
  slug?: string[];
}>;

const fetchArticleById = cache(
  async (articleId: number): Promise<ArticleModel | null> => {
    if (!Number.isFinite(articleId) || articleId <= 0) return null;
    try {
      const service = new HomePageService();
      const result = await service.getArticle(articleId);
      if (result.succeeded && result.data && result.data.id) {
        return result.data;
      }
      return null;
    } catch {
      return null;
    }
  },
);

const fetchRelatedArticles = cache(
  async (articleId: number): Promise<ArticleModel[]> => {
    try {
      const service = new HomePageService();
      const result = await service.getRelatedArticlesList(articleId, 3);
      if (result.succeeded && Array.isArray(result.data)) {
        return result.data;
      }
      return [];
    } catch {
      return [];
    }
  },
);

export async function generateMetadata({
  params,
}: {
  params: RouteParams;
}): Promise<Metadata> {
  const {id} = await params;
  const numericId = Number.parseInt(id, 10);
  const t = await getTranslations('homepage.blog');

  if (!Number.isFinite(numericId) || numericId <= 0) {
    return {title: t('notFound')};
  }

  const article = await fetchArticleById(numericId);
  if (!article) {
    return {title: t('notFound')};
  }

  const canonicalPath = articlePath(article);
  const description =
    article.metaDescription?.trim() ||
    truncateText(stripHtml(article.body)?.slice(0, 300) || article.subject);
  const coverUrl = resolveArticleImageUrl(article) ?? undefined;
  const metaKeywords = article.metaKeywords
    ? article.metaKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean)
    : [];
  const keywords = Array.from(
    new Set([
      ...metaKeywords,
      ...(article.tags ?? []),
      ...(article.topics ?? []),
    ]),
  ).filter(Boolean);

  const base = buildPageMetadata({
    title: article.metaTitle?.trim() || article.subject,
    description,
    path: canonicalPath,
    keywords: keywords.length > 0 ? keywords : undefined,
    image: coverUrl,
  });

  const publishedIso = article.publishDate
    ? new Date(article.publishDate).toISOString()
    : undefined;
  const modifiedIso = article.editDate
    ? new Date(article.editDate).toISOString()
    : publishedIso;

  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: 'article',
      publishedTime: publishedIso,
      modifiedTime: modifiedIso,
      authors: article.writer?.name
        ? [article.writer.name]
        : article.writer?.userName
          ? [article.writer.userName]
          : undefined,
      tags: keywords.length > 0 ? keywords : undefined,
    },
  };
}

export default async function BlogArticleDetailPage({
  params,
}: {
  params: RouteParams;
}) {
  const {id, slug} = await params;
  const numericId = Number.parseInt(id, 10);

  if (!Number.isFinite(numericId) || numericId <= 0) {
    notFound();
  }

  const [article, relatedArticles, locale, t] = await Promise.all([
    fetchArticleById(numericId),
    fetchRelatedArticles(numericId),
    getLocale(),
    getTranslations('homepage.blog'),
  ]);

  if (!article) {
    notFound();
  }

  const canonicalPath = articlePath(article);
  if (!slug || slug.length === 0) {
    permanentRedirect(canonicalPath);
  }

  const canonicalUrl = absoluteUrl(canonicalPath);
  const {html: preparedHtml, toc} = prepareArticleHtmlAndToc(article.body);
  const readingMinutes = estimateReadingMinutes(article.body);
  const publishedDateLabel = formatArticleDate(
    article.publishDate || article.registerDate,
    locale,
  );
  const editedDateLabel = article.editDate
    ? formatArticleDate(article.editDate, locale)
    : '';

  const authorName =
    article.writer?.name?.trim() ||
    article.writer?.userName?.trim() ||
    t('editorialTeam');
  const authorAvatarUrl = resolveAuthorAvatarUrl(article.writer?.avatar);
  const editorName =
    article.editor?.name?.trim() || article.editor?.userName?.trim() || '';
  const hasCoverImage = Boolean(resolveArticleImageUrl(article));
  const coverImageForSchema =
    resolveArticleImageUrl(article) ?? defaultOgImage();
  const primaryTopic = article.topics?.[0];

  const publishedIso = article.publishDate
    ? new Date(article.publishDate).toISOString()
    : article.registerDate
      ? new Date(article.registerDate).toISOString()
      : undefined;
  const modifiedIso = article.editDate
    ? new Date(article.editDate).toISOString()
    : publishedIso;

  const breadcrumbItems: Array<Record<string, unknown>> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: t('breadcrumbHome'),
      item: absoluteUrl('/'),
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: t('breadcrumbBlog'),
      item: absoluteUrl('/blog'),
    },
  ];

  if (primaryTopic) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: primaryTopic,
      item: absoluteUrl(`/blog?topic=${encodeURIComponent(primaryTopic)}`),
    });
  }

  breadcrumbItems.push({
    '@type': 'ListItem',
    position: breadcrumbItems.length + 1,
    name: article.subject,
    item: canonicalUrl,
  });

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: article.metaTitle?.trim() || article.subject,
            description:
              article.metaDescription?.trim() ||
              truncateText(
                stripHtml(article.body)?.slice(0, 300) || article.subject,
              ),
            image: [coverImageForSchema],
            datePublished: publishedIso,
            dateModified: modifiedIso,
            author: {
              '@type': 'Person',
              name: authorName,
            },
            publisher: {
              '@type': 'Organization',
              name: CONFIG.APP_HEADER,
              logo: {
                '@type': 'ImageObject',
                url: defaultOgImage(),
              },
            },
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': canonicalUrl,
            },
            ...(primaryTopic ? {articleSection: primaryTopic} : {}),
            ...(article.tags?.length
              ? {keywords: article.tags.join(', ')}
              : {}),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ]}
      />

      <ArticleViewTracker articleId={article.id} />
      <ReadingProgressBar targetId="article-body-content" />
      <Header />

      <div className="min-h-screen flex flex-col pb-20 lg:pb-0 bg-background">
        <main className="flex-1">
          {/* Editorial Article Header */}
          <header className="relative border-b border-ecommerce-border/75 bg-ecommerce-surface/65">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-8 sm:pt-10 sm:pb-10">
              <Breadcrumb className="mb-6">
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
                    <BreadcrumbLink
                      href="/blog"
                      className="text-ecommerce-text-muted hover:text-ecommerce-text-primary text-sm">
                      {t('breadcrumbBlog')}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  {primaryTopic ? (
                    <>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbLink
                          href={`/blog?topic=${encodeURIComponent(primaryTopic)}`}
                          className="text-ecommerce-text-muted hover:text-ecommerce-text-primary text-sm">
                          {primaryTopic}
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                    </>
                  ) : null}
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="text-sm text-ecommerce-text-primary font-medium truncate max-w-[220px] sm:max-w-[340px]">
                      {article.subject}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>

              <div className="max-w-4xl">
                {/* Topic badges & reading time */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {article.isPinned ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 text-amber-700 dark:text-amber-300 px-3 py-1 text-xs font-bold">
                      <Pin size={12} className="fill-current" />
                      {t('pinnedBadge')}
                    </span>
                  ) : null}

                  {article.topics?.map((topic) => (
                    <Link
                      key={topic}
                      href={`/blog?topic=${encodeURIComponent(topic)}`}
                      className="inline-flex items-center rounded-full bg-ecommerce-teal/12 text-ecommerce-teal hover:bg-ecommerce-teal/20 transition-colors px-3 py-1 text-xs font-semibold">
                      {topic}
                    </Link>
                  ))}

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-ecommerce-surface-hover px-3 py-1 text-xs font-medium text-ecommerce-text-secondary border border-ecommerce-border/70">
                    <Clock size={12} className="text-primary" />
                    {t('readingTime', {minutes: readingMinutes})}
                  </span>

                  {article.viewCount !== undefined && article.viewCount > 0 ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-ecommerce-surface-hover px-3 py-1 text-xs font-medium text-ecommerce-text-secondary border border-ecommerce-border/70">
                      <Eye size={12} className="text-ecommerce-teal" />
                      <span className="tabular-nums">
                        {article.viewCount.toLocaleString()}
                      </span>
                    </span>
                  ) : null}
                </div>

                {/* Headline */}
                <h1 className="text-2xl sm:text-4xl lg:text-[2.45rem] font-extrabold text-ecommerce-text-primary leading-[1.3] tracking-tight mb-6">
                  {article.subject}
                </h1>

                {/* Byline & Dates */}
                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-ecommerce-text-secondary">
                  <div className="flex items-center gap-2.5">
                    {authorAvatarUrl ? (
                      <img
                        src={authorAvatarUrl}
                        alt={authorName}
                        className="h-10 w-10 rounded-full object-cover border border-ecommerce-border"
                      />
                    ) : (
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <UserIcon size={18} />
                      </span>
                    )}
                    <div>
                      <div className="font-bold text-ecommerce-text-primary">
                        {authorName}
                      </div>
                      {editorName && editorName !== authorName ? (
                        <div className="text-xs text-ecommerce-text-muted">
                          {t('editedBy')}: {editorName}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {publishedDateLabel ? (
                    <>
                      <span className="h-4 w-px bg-ecommerce-border hidden sm:inline-block" />
                      <div className="inline-flex items-center gap-1.5 text-ecommerce-text-muted">
                        <Calendar size={14} />
                        <span>
                          {t('publishedOn')}: {publishedDateLabel}
                        </span>
                      </div>
                    </>
                  ) : null}

                  {editedDateLabel &&
                  editedDateLabel !== publishedDateLabel ? (
                    <>
                      <span className="h-4 w-px bg-ecommerce-border hidden sm:inline-block" />
                      <div className="text-ecommerce-text-muted">
                        {t('updatedOn')}: {editedDateLabel}
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          </header>

          {/* Main Reading Container */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            {/* Hero Cover Frame */}
            {hasCoverImage ? (
              <div className="mb-8 sm:mb-12 rounded-3xl overflow-hidden border border-ecommerce-border bg-ecommerce-surface shadow-xs max-h-[520px]">
                <ArticleCover
                  article={article}
                  priority
                  className="aspect-[16/9] sm:aspect-[21/9] max-h-[520px] w-full"
                  imgClassName="group-hover:scale-100"
                />
              </div>
            ) : null}

            {/* Asymmetric 8/4 Reading Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
              <div className="lg:col-span-8 min-w-0">
                <ArticleMobileToc toc={toc} />

                <article
                  id="article-body-content"
                  className="rounded-3xl bg-ecommerce-surface border border-ecommerce-border p-6 sm:p-9 lg:p-11">
                  <div
                    className="article-prose"
                    dangerouslySetInnerHTML={{__html: preparedHtml}}
                  />

                  {/* Article Tags */}
                  {article.tags && article.tags.length > 0 ? (
                    <div className="mt-10 pt-6 border-t border-ecommerce-border">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-ecommerce-text-muted mb-3">
                        <Hash size={14} className="text-ecommerce-teal" />
                        <span>{t('tagsTitle')}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {article.tags.filter(Boolean).map((tag) => (
                          <Link
                            key={tag}
                            href={`/blog?tag=${encodeURIComponent(tag)}`}
                            className="inline-flex items-center gap-1 rounded-xl border border-ecommerce-border bg-ecommerce-surface-hover hover:border-primary/40 hover:text-primary px-3 py-1.5 text-xs font-semibold text-ecommerce-text-secondary transition-colors">
                            <span className="opacity-60">#</span>
                            {tag}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* Bottom Share & Back Strip */}
                  <div className="mt-8 pt-6 border-t border-ecommerce-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <Link
                      href="/blog"
                      className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary/80 transition-colors">
                      <ArrowLeft size={16} className="ltr:rotate-0 rtl:rotate-180" />
                      {t('backToBlog')}
                    </Link>

                    <div className="lg:hidden">
                      <ArticleShareButtons
                        title={article.subject}
                        shareUrl={canonicalUrl}
                      />
                    </div>
                  </div>
                </article>
              </div>

              {/* Sticky Companion Sidebar (Desktop) */}
              <div className="hidden lg:block lg:col-span-4">
                <ArticleSidebarCompanion
                  toc={toc}
                  title={article.subject}
                  shareUrl={canonicalUrl}
                  targetId="article-body-content"
                />
              </div>
            </div>

            {/* Shoppable Matched Store Products */}
            <ArticleRelatedProducts
              articleId={article.id}
              tags={article.tags}
              topics={article.topics}
              subject={article.subject}
            />

            {/* Related Articles */}
            {relatedArticles.length > 0 ? (
              <section className="mt-14 pt-10 border-t border-ecommerce-border">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-ecommerce-text-primary">
                      {t('relatedArticlesTitle')}
                    </h2>
                    <p className="text-sm text-ecommerce-text-muted mt-1">
                      {t('relatedArticlesSubtitle')}
                    </p>
                  </div>
                  <Link
                    href="/blog"
                    className="text-sm font-bold text-primary hover:text-primary/80 transition-colors">
                    {t('viewAllArticles')}
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {relatedArticles.map((related) => (
                    <ArticleCard key={related.id} article={related} />
                  ))}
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
