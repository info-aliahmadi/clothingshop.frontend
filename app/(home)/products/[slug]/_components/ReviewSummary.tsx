'use client';

import type {RefObject} from 'react';
import {useTranslations} from 'next-intl';
import {StarRating} from '@root/app/(home)/_components/ui/star-rating';

export default function ReviewSummary({
  rating,
  reviewCount,
  reviewsTargetId = 'product-reviews',
  scrollRootRef,
}: Readonly<{
  rating: number;
  reviewCount: number;
  reviewsTargetId?: string;
  scrollRootRef?: RefObject<HTMLElement | null>;
}>) {
  const t = useTranslations('');

  const scrollToReviews = () => {
    const el = document.getElementById(reviewsTargetId);
    if (!el) return;

    const root = scrollRootRef?.current;
    if (root) {
      const rootRect = root.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const top = elRect.top - rootRect.top + root.scrollTop - 12;
      root.scrollTo({top, behavior: 'smooth'});
      return;
    }

    el.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  return (
    <div className="flex items-center gap-2 group">
      <StarRating rating={rating} size={16} />
      <span className="text-sm font-medium text-ecommerce-text-primary">
        {rating.toFixed(1)}
      </span>
      <button
        type="button"
        onClick={scrollToReviews}
        className="text-sm text-ecommerce-text-muted group-hover:text-ecommerce-red transition-colors"
        aria-label={t('homepage.productDetail.scrollToReviews')}
      >
        ({reviewCount ?? 0} {t('homepage.productDetail.reviewsTab').toLowerCase()})
      </button>
    </div>
  );
}
