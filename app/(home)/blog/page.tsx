import type {Metadata} from 'next';
import {Suspense} from 'react';
import {getTranslations} from 'next-intl/server';
import {absoluteUrl, buildPageMetadata, noIndexRobots} from '@(home)/_lib/seo';
import {JsonLd} from '@(home)/_components/seo/json-ld';
import BlogClient from './_components/blog-client';
import BlogLoading from './loading';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function hasFilterParams(
  params: Record<string, string | string[] | undefined>,
): boolean {
  if (firstParam(params.q)?.trim()) return true;
  if (firstParam(params.topic)?.trim()) return true;
  if (firstParam(params.tag)?.trim()) return true;
  const page = firstParam(params.page);
  if (page && page !== '1') return true;
  return false;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const params = await searchParams;
  const t = await getTranslations('homepage.blog');
  const base = buildPageMetadata({
    title: t('title'),
    description: t('subtitle'),
    path: '/blog',
  });

  if (hasFilterParams(params)) {
    return {
      ...base,
      robots: noIndexRobots,
    };
  }

  return base;
}

export default async function BlogPage() {
  const t = await getTranslations('homepage.blog');

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'Blog',
            name: t('title'),
            description: t('subtitle'),
            url: absoluteUrl('/blog'),
          },
          {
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
                name: t('breadcrumbBlog'),
                item: absoluteUrl('/blog'),
              },
            ],
          },
        ]}
      />
      <Suspense fallback={<BlogLoading />}>
        <BlogClient />
      </Suspense>
    </>
  );
}
