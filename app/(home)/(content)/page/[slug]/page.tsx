import {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getTranslations} from 'next-intl/server';
import Link from 'next/link';
import {Home} from 'lucide-react';

import PageModel from '@root/app/dashboard/(cms)/_types/Page/PageModel';
import HomePageService from '@(home)/_services/HomePageService';
import {Header} from '@(home)/_components/ecommerce/header';
import {Footer} from '@(home)/_components/ecommerce/footer';
import {BackToTop} from '@(home)/_components/ecommerce/back-to-top';
import {MobileBottomNav} from '@(home)/_components/ecommerce/mobile-bottom-nav';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@(home)/_components/ui/breadcrumb';
import {
  absoluteUrl,
  buildPageMetadata,
  stripHtml,
  truncateText,
} from '@(home)/_lib/seo';
import {JsonLd} from '@(home)/_components/seo/json-ld';

async function getCmsPage(slug: string): Promise<PageModel | null> {
  try {
    const service = new HomePageService();
    const result = await service.getPageByTitle(decodeURIComponent(slug));
    if (result.succeeded && result.data) return result.data;
    return null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{slug: string}>;
}): Promise<Metadata> {
  const {slug} = await params;
  const page = await getCmsPage(slug);
  const t = await getTranslations('homepage.cmsPage');

  if (!page) {
    return {title: t('notFound')};
  }

  const path = `/page/${encodeURIComponent(page.pageTitle || slug)}`;
  const description = truncateText(
    stripHtml(page.body)?.slice(0, 300) || page.subject,
  );

  return buildPageMetadata({
    title: page.subject,
    description,
    path,
    keywords: page.tags?.filter(Boolean),
  });
}

export default async function CmsPage({
  params,
}: {
  params: Promise<{slug: string}>;
}) {
  const {slug} = await params;
  const page = await getCmsPage(slug);
  const t = await getTranslations('homepage.cmsPage');

  if (!page) {
    notFound();
  }

  const pagePath = `/page/${encodeURIComponent(page.pageTitle || slug)}`;

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: t('breadcrumbHome'),
              item: absoluteUrl('/'),
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: page.subject,
              item: absoluteUrl(pagePath),
            },
          ],
        }}
      />
      <Header />
      <div className="min-h-screen flex flex-col pb-20 lg:pb-0 bg-background">
        <main className="flex-1 w-full">
          <div className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-ecommerce-red/[0.04] via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-0 end-1/4 w-72 h-72 bg-ecommerce-teal/[0.06] rounded-full blur-3xl pointer-events-none" />

            <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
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
                    <BreadcrumbPage className="text-sm text-ecommerce-text-primary font-medium truncate max-w-[240px]">
                      {page.subject}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>

              <article>
                <h1 className="text-2xl sm:text-3xl font-bold text-ecommerce-text-primary leading-tight mb-6 sm:mb-8">
                  {page.subject}
                </h1>

                {page.tags?.length ? (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {page.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-full bg-primary/10 text-primary px-2.5 py-0.5 text-xs font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}

                <div
                  className="cms-page-body"
                  dangerouslySetInnerHTML={{__html: page.body ?? ''}}
                />
              </article>

              <div className="mt-10 pt-6 border-t border-ecommerce-border">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors">
                  <Home size={16} />
                  {t('backToHome')}
                </Link>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
      <BackToTop />
      <MobileBottomNav />
    </>
  );
}
