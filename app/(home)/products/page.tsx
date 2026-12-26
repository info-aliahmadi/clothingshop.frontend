import type {Metadata} from 'next';
import {Suspense} from 'react';
import {getTranslations} from 'next-intl/server';
import {
  buildPageMetadata,
  noIndexRobots,
} from '../_lib/seo';
import ProductsClient from './products-client';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function hasHeavyFilters(
  params: Record<string, string | string[] | undefined>,
): boolean {
  const search = firstParam(params.search)?.trim();
  if (search) return true;
  // Paginated/filter combinations should not create duplicate indexable URLs.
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
  const t = await getTranslations('homepage.shopPage');
  const base = buildPageMetadata({
    title: t('title'),
    description: t('subtitle'),
    path: '/products',
  });

  if (hasHeavyFilters(params)) {
    return {
      ...base,
      robots: noIndexRobots,
    };
  }

  return base;
}

export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <ProductsClient />
    </Suspense>
  );
}
