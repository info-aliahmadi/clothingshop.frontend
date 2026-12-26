'use client';

import {useMemo} from 'react';
import Link from 'next/link';
import {useQuery} from '@tanstack/react-query';
import {useTranslations} from 'next-intl';
import {ArrowRight, Sparkles} from 'lucide-react';
import HomePageService from '@(home)/_services/HomePageService';
import ProductDisplayModel from '@(home)/_types/Product/ProductDisplayModel';
import SortingType from '@root/app/types/enums/SortingType';
import {ProductCard} from '@(home)/_components/ecommerce/product-card';
import ProductListCard from '@(home)/_components/ecommerce/product-list';
import {Skeleton} from '@(home)/_components/ui/skeleton';

const homePageService = new HomePageService();

interface ArticleRelatedProductsProps {
  articleId: number;
  tags?: string[];
  topics?: string[];
  subject: string;
}

export function ArticleRelatedProducts({
  articleId,
  tags = [],
  topics = [],
  subject,
}: ArticleRelatedProductsProps) {
  const t = useTranslations('homepage.blog');

  const keywords = useMemo(() => {
    const candidates = [...tags, ...topics]
      .map((item) => item?.trim())
      .filter((item): item is string => Boolean(item && item.length >= 2));

    if (candidates.length === 0 && subject?.trim()) {
      const words = subject
        .trim()
        .split(/\s+/)
        .filter((w) => w.length >= 3)
        .slice(0, 2)
        .join(' ');
      if (words) candidates.push(words);
    }

    return Array.from(new Set(candidates)).slice(0, 3);
  }, [subject, tags, topics]);

  const {data: products = [], isLoading} = useQuery({
    queryKey: ['article-related-products', articleId, keywords],
    queryFn: async () => {
      const collected = new Map<number, ProductDisplayModel>();

      for (const keyword of keywords) {
        if (collected.size >= 4) break;
        try {
          const res = await homePageService.getProducts({
            searchInput: keyword,
            pageIndex: 1,
            pageSize: 4,
            sorting: SortingType.SortNewest,
          });
          if (res.succeeded && res.data?.items) {
            for (const prod of res.data.items) {
              if (!collected.has(prod.id)) {
                collected.set(prod.id, prod);
              }
              if (collected.size >= 4) break;
            }
          }
        } catch {
          // continue to next keyword or fallback
        }
      }

      if (collected.size < 4) {
        try {
          const fallback = await homePageService.getFeaturedProducts();
          if (fallback.succeeded && fallback.data?.items) {
            for (const prod of fallback.data.items) {
              if (!collected.has(prod.id)) {
                collected.set(prod.id, prod);
              }
              if (collected.size >= 4) break;
            }
          }
        } catch {
          // ignore fallback error
        }
      }

      return Array.from(collected.values()).slice(0, 4);
    },
    staleTime: 3 * 60_000,
  });

  if (!isLoading && products.length === 0) return null;

  return (
    <section className="mt-14 pt-10 border-t border-ecommerce-border">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-ecommerce-amber/12 text-ecommerce-amber px-3 py-1 text-xs font-bold mb-2">
            <Sparkles size={13} />
            <span>{t('relatedProductsTitle')}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-ecommerce-text-primary">
            {t('relatedProductsTitle')}
          </h2>
          <p className="text-sm text-ecommerce-text-muted mt-1">
            {t('relatedProductsSubtitle')}
          </p>
        </div>

        <Link
          href={
            keywords[0]
              ? `/products?search=${encodeURIComponent(keywords[0])}`
              : '/products'
          }
          className="inline-flex items-center gap-1.5 rounded-xl border border-ecommerce-border bg-ecommerce-surface hover:border-primary/40 px-4 py-2 text-xs sm:text-sm font-bold text-ecommerce-text-primary transition-colors">
          {t('browseAllProducts')}
          <ArrowRight size={15} className="rtl:rotate-180" />
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({length: 4}).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-ecommerce-surface border border-ecommerce-border overflow-hidden p-4 space-y-3">
              <Skeleton className="aspect-square w-full rounded-xl" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:hidden">
            {products.map((product, index) => (
              <ProductListCard
                key={`art-mob-prod-${product.id}`}
                product={product}
                index={index}
              />
            ))}
          </div>
          <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product, index) => (
              <ProductCard
                key={`art-prod-${product.id}`}
                product={product}
                index={index}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
