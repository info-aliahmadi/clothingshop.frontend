'use client';

import {useCallback, useRef} from 'react';
import {ChevronLeft, ChevronRight, Sparkles} from 'lucide-react';
import {motion} from 'framer-motion';
import {useLocale, useTranslations} from 'next-intl';
import {ProductCard} from '@root/app/(home)/_components/ecommerce/product-card';
import ProductDisplayModel from '@root/app/(home)/_types/Product/ProductDisplayModel';
import {resolveLocale} from '@root/utils/resolver';
import type {Locale} from '@root/locales/Language';

interface RelatedProductsCarouselProps {
  products: ProductDisplayModel[];
}

export default function RelatedProductsCarousel({
  products,
}: Readonly<RelatedProductsCarouselProps>) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const isRtl = resolveLocale(locale).direction === 'rtl';
  const scrollRef = useRef<HTMLDivElement>(null);

  /** Scroll toward reading-order start (`prev`) or end (`next`). */
  const scroll = useCallback(
    (direction: 'prev' | 'next') => {
      const el = scrollRef.current;
      if (!el) return;

      const rtl =
        getComputedStyle(el).direction === 'rtl' || isRtl;
      const delta = 360;
      // In RTL, "next" moves toward the visual left (negative scrollLeft in most engines).
      const signed =
        direction === 'next'
          ? rtl
            ? -delta
            : delta
          : rtl
            ? delta
            : -delta;

      el.scrollBy({left: signed, behavior: 'smooth'});
    },
    [isRtl],
  );

  if (!products.length) return null;

  return (
    <section className="mt-10 sm:mt-14 pt-8 sm:pt-10 border-t border-ecommerce-border">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ecommerce-teal/10 text-ecommerce-teal">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-ecommerce-text-primary tracking-tight">
            {t('homepage.productDetail.relatedProducts')}
          </h2>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={() => scroll('prev')}
            className="w-9 h-9 rounded-full bg-white dark:bg-ecommerce-surface shadow-md border border-ecommerce-border flex items-center justify-center text-ecommerce-text-secondary hover:bg-ecommerce-teal hover:text-white hover:border-ecommerce-teal transition-colors"
            aria-label={t('homepage.trending.scrollLeft')}>
            <ChevronLeft size={16} className="rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scroll('next')}
            className="w-9 h-9 rounded-full bg-white dark:bg-ecommerce-surface shadow-md border border-ecommerce-border flex items-center justify-center text-ecommerce-text-secondary hover:bg-ecommerce-teal hover:text-white hover:border-ecommerce-teal transition-colors"
            aria-label={t('homepage.trending.scrollRight')}>
            <ChevronRight size={16} className="rtl:rotate-180" />
          </button>
        </div>
      </div>

      <div className="relative">
        <div
          ref={scrollRef}
          dir={isRtl ? 'rtl' : 'ltr'}
          className="flex items-start gap-4 sm:gap-5 overflow-x-auto overflow-y-hidden scrollbar-thin snap-x snap-mandatory py-3 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
          {products.map((product, index) => (
            <motion.div
              key={`related-${product.id}`}
              initial={{opacity: 0}}
              whileInView={{opacity: 1}}
              viewport={{once: true, margin: '-20px'}}
              transition={{duration: 0.35, delay: Math.min(index * 0.04, 0.24)}}
              className="w-[min(88vw,340px)] sm:w-[360px] lg:w-[380px] shrink-0 snap-start">
              <ProductCard
                product={product}
                index={index}
                imageAspectClassName="h-44 sm:h-52 w-full"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
