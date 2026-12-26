'use client';

import Link from 'next/link';
import {useTranslations} from 'next-intl';
import {AlertTriangle, ArrowRight} from 'lucide-react';
import {Button} from '@(home)/_components/ui/button';
import type ProductDisplayModel from '@(home)/_types/Product/ProductDisplayModel';
import {YOUNG_CHILD_MONTHS_THRESHOLD} from '@(home)/_lib/age-range';
import {AgeGuideProductCard} from './age-guide-product-card';

interface AgeGuideResultsProps {
  products: ProductDisplayModel[];
  childMonths: number;
  shopHref: string;
  matchingAgeLabels: string[];
  isLoading: boolean;
  hasSearched: boolean;
}

export function AgeGuideResults({
  products,
  childMonths,
  shopHref,
  matchingAgeLabels,
  isLoading,
  hasSearched,
}: Readonly<AgeGuideResultsProps>) {
  const t = useTranslations('homepage.ageGuide');
  const showYoungChildContext = childMonths < YOUNG_CHILD_MONTHS_THRESHOLD;

  if (!hasSearched) {
    return (
      <div className="rounded-2xl border border-dashed border-ecommerce-border bg-ecommerce-surface/50 px-6 py-16 text-center">
        <p className="text-sm text-ecommerce-text-muted">{t('resultsEmptyPrompt')}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-ecommerce-border bg-ecommerce-surface px-6 py-16 text-center">
        <p className="text-sm text-ecommerce-text-muted">{t('loading')}</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="space-y-4 rounded-2xl border border-ecommerce-border bg-ecommerce-surface px-6 py-12 text-center">
        <p className="text-sm text-ecommerce-text-muted">{t('noResults')}</p>
        <Button asChild variant="outline">
          <Link href="/products">{t('browseAll')}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ecommerce-text-primary">
            {t('resultsTitle', {count: products.length})}
          </h2>
          {matchingAgeLabels.length > 0 && (
            <p className="mt-1 text-sm text-ecommerce-text-muted">
              {t('matchedRanges', {ranges: matchingAgeLabels.join(', ')})}
            </p>
          )}
        </div>
        <Button asChild variant="outline" className="shrink-0">
          <Link href={shopHref}>
            {t('seeAllInShop')}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
        </Button>
      </div>

      {showYoungChildContext && (
        <div className="flex gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>{t('youngChildNotice')}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product, index) => (
          <AgeGuideProductCard
            key={product.id}
            product={product}
            index={index}
            childMonths={childMonths}
          />
        ))}
      </div>
    </div>
  );
}
