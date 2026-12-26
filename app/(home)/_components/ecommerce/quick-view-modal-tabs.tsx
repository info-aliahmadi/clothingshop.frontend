'use client';

import type {RefObject} from 'react';
import {
  Calendar,
  FileText,
  Headphones,
  MessageSquareText,
  Package,
  RotateCcw,
  Truck,
  Award,
} from 'lucide-react';
import {useTranslations} from 'next-intl';
import ProductReviews from '@root/app/(home)/_components/ecommerce/ProductReviews';
import ProductSectionNav from '@root/app/(home)/products/[slug]/_components/ProductSectionNav';
import ProductReviewDisplayModel from '../../_types/Product/ProductReviewDisplayModel';
import ProductDisplayModel from '../../_types/Product/ProductDisplayModel';
import DeliveryDateType from '@root/app/types/enums/DeliveryDateType';
import {StarRating} from '../ui/star-rating';

const QV_DESCRIPTION_ID = 'qv-product-description';
const QV_SHIPPING_ID = 'qv-product-shipping';
const QV_REVIEWS_ID = 'qv-product-reviews';

interface QuickViewDetailSectionsProps {
  product: ProductDisplayModel;
  reviews: ProductReviewDisplayModel[];
  reviewsLoading: boolean;
  reviewCount: number;
  scrollRootRef: RefObject<HTMLElement | null>;
}

export function QuickViewDetailSections({
  product,
  reviews,
  reviewsLoading,
  reviewCount,
  scrollRootRef,
}: Readonly<QuickViewDetailSectionsProps>) {
  const t = useTranslations();
  const averageRating =
    product.approvedTotalReviews > 0
      ? product.approvedRatingSum / product.approvedTotalReviews
      : 0;

  const deliveryDateLabels: Record<number, string> = {
    [DeliveryDateType.OneDay]: t('homepage.productDetail.deliveryOneDay'),
    [DeliveryDateType.ThreeDays]: t('homepage.productDetail.deliveryThreeDays'),
    [DeliveryDateType.OneWeek]: t('homepage.productDetail.deliveryOneWeek'),
    [DeliveryDateType.OneMonth]: t('homepage.productDetail.deliveryOneMonth'),
  };

  const shippingCards = [
    {
      icon: Calendar,
      title: t('homepage.productDetail.estimatedDelivery'),
      desc:
        product.deliveryDateName ||
        deliveryDateLabels[product.deliveryDateType] ||
        t('homepage.productDetail.deliveryEstimate'),
      color: 'text-ecommerce-blue',
    },
    ...(product.isFreeShipping
      ? [
          {
            icon: Truck,
            title: t('homepage.productDetail.freeShipping'),
            desc: t('homepage.productDetail.freeShippingDesc'),
            color: 'text-ecommerce-emerald',
          },
        ]
      : []),
    {
      icon: RotateCcw,
      title: product.notReturnable
        ? t('homepage.productDetail.notReturnablePolicy')
        : t('homepage.productDetail.returnPolicy'),
      desc: product.notReturnable
        ? t('homepage.productDetail.notReturnableDesc')
        : t('homepage.productDetail.returnPolicyDesc'),
      color: product.notReturnable ? 'text-ecommerce-red' : 'text-ecommerce-purple',
    },
    {
      icon: Award,
      title: t('homepage.productDetail.warranty'),
      desc: t('homepage.productDetail.warrantyDesc'),
      color: 'text-ecommerce-rose',
    },
    {
      icon: Headphones,
      title: t('homepage.productDetail.customerSupport'),
      desc: t('homepage.productDetail.customerSupportDesc'),
      color: 'text-ecommerce-blue',
    },
  ];

  return (
    <div className="mt-5 border-t border-ecommerce-border pt-4">
      <ProductSectionNav
        scrollRootRef={scrollRootRef}
        className="mb-4"
        tabs={[
          {
            id: QV_DESCRIPTION_ID,
            label: t('homepage.productDetail.description'),
          },
          {
            id: QV_SHIPPING_ID,
            label: t('homepage.productDetail.shippingInfo'),
          },
          {
            id: QV_REVIEWS_ID,
            label: `${t('homepage.productDetail.reviewsTab')} (${product.approvedTotalReviews})`,
          },
        ]}
      />

      <div className="space-y-6">
        <section id={QV_DESCRIPTION_ID} className="scroll-mt-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FileText className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-ecommerce-text-primary">
              {t('homepage.productDetail.productDescription')}
            </h3>
          </div>
          {product.fullDescription ? (
            <div
              className="prose prose-sm max-w-none rounded-xl border border-ecommerce-border/60 bg-ecommerce-surface-hover/40 p-3 text-sm leading-relaxed text-ecommerce-text-secondary cms-page-body"
              dangerouslySetInnerHTML={{__html: product.fullDescription}}
            />
          ) : (
            <p className="text-sm text-ecommerce-text-muted">
              {t('homepage.quickView.description')}
            </p>
          )}
        </section>

        <section id={QV_SHIPPING_ID} className="scroll-mt-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
              <Package className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-ecommerce-text-primary">
              {t('homepage.productDetail.shippingInfo')}
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {shippingCards.map((card) => (
              <div
                key={card.title}
                className="rounded-xl border border-ecommerce-border/60 bg-ecommerce-surface-hover/40 p-3"
              >
                <div
                  className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-ecommerce-border/30 ${card.color}`}
                >
                  <card.icon size={16} />
                </div>
                <p className="text-xs font-semibold text-ecommerce-text-primary">
                  {card.title}
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ecommerce-text-muted">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id={QV_REVIEWS_ID} className="scroll-mt-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-300">
              <MessageSquareText className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-ecommerce-text-primary">
                {t('homepage.productDetail.reviewsTab')} ({product.approvedTotalReviews})
              </h3>
              <div className="mt-0.5 flex items-center gap-1.5">
                <StarRating rating={averageRating} size={12} />
                <span className="text-[11px] text-ecommerce-text-muted">
                  {averageRating.toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          <ProductReviews
            product={product}
            reviews={reviews}
            reviewsLoading={reviewsLoading}
            reviewCount={reviewCount}
            ratingSum={product.approvedRatingSum}
            variant="quick"
          />
        </section>
      </div>
    </div>
  );
}

/** @deprecated Use QuickViewDetailSections */
export const QuickViewTabs = QuickViewDetailSections;
