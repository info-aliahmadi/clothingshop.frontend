'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import { useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { AlertTriangle, Baby, CheckCircle2, ShieldAlert, ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';
import {useAttributeTypes} from '@root/app/types/useAttributeTypes';
import type ProductDisplayModel from '@(home)/_types/Product/ProductDisplayModel';
import { getProductPricing } from '@(home)/_types/Product/ProductDisplayModel';
import { cn, GetImage, productPath } from '@(home)/_lib/utils';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import { useFlyToCart } from '@(home)/_hooks/use-fly-to-cart';
import CartItem from '@(home)/_types/Order/CartItem';
interface AgeGuideProductCardProps {
  product: ProductDisplayModel;
  index?: number;
  childMonths: number;
}

export function AgeGuideProductCard({
  product,
  index = 0,
}: Readonly<AgeGuideProductCardProps>) {
  const {currencyType: shopCurrency} = useShopSettings();
  const {byKey, keyFor} = useAttributeTypes();
  const t = useTranslations('homepage.ageGuide');
  const tCommon = useTranslations('homepage.common');
  const { handleAddToCartWithAnimation } = useFlyToCart();
  const [imageLoaded, setImageLoaded] = useState(false);

  const image = GetImage(product.imagePreview, true);
  const { cheapestVariant, minSellPrice, totalStock } = getProductPricing(
    product.variants ?? [],
  );

  const ageAttrs = (product.attributes ?? []).filter(
    (a) => keyFor(a.attributeType) === 'agerange',
  );
  const safetyAttrs = (product.attributes ?? []).filter(
    (a) => keyFor(a.attributeType) === 'fitandcare',
  );

  const hasCaution = safetyAttrs.length > 0;
  const isOutOfStock = totalStock === 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!cheapestVariant || isOutOfStock) return;
    handleAddToCartWithAnimation(e, image, {
      id: product.id,
      name: product.name,
      slug: product.slug,
      variant: cheapestVariant,
      image: product.imagePreview,
      categories: product.categories || [],
      manufacturers: product.manufacturers || [],
    } as CartItem);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: Math.min(index, 8) * 0.04,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-2xl border bg-white shadow-sm dark:bg-ecommerce-surface',
        hasCaution
          ? 'border-red-500/40 ring-1 ring-red-500/15'
          : 'border-emerald-500/30 ring-1 ring-emerald-500/10',
      )}
    >
      <Link href={productPath(product)} className="group flex min-h-0 flex-1 flex-col">
        <div className="relative aspect-[4/3] overflow-hidden bg-ecommerce-surface-hover dark:bg-[#252836]">
          {!imageLoaded && <div className="absolute inset-0 animate-pulse bg-muted" />}
          <img
            src={image}
            alt={product.name}
            className={cn(
              'h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]',
              imageLoaded ? 'opacity-100' : 'opacity-0',
            )}
            onLoad={() => setImageLoaded(true)}
            loading="lazy"
          />

          <div
            className={cn(
              'absolute start-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm',
              hasCaution
                ? 'bg-red-600 text-white'
                : 'bg-emerald-600 text-white',
            )}
          >
            {hasCaution ? (
              <>
                <ShieldAlert className="size-3.5 shrink-0" aria-hidden />
                {t('cardCaution')}
              </>
            ) : (
              <>
                <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
                {t('cardSafe')}
              </>
            )}
          </div>

          {isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/45">
              <span className="rounded-lg bg-black/65 px-3 py-1.5 text-xs font-bold text-white">
                {tCommon('outOfStock')}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-3 p-3.5 sm:p-4">
          <div>
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-ecommerce-text-primary group-hover:text-ecommerce-red sm:text-[15px]">
              {product.name}
            </h3>
            {minSellPrice != null && (
              <p className="mt-1 text-sm font-bold text-ecommerce-text-primary">
                {CurrencyViewer(minSellPrice, product.currencyType || shopCurrency)}
              </p>
            )}
          </div>

          {ageAttrs.length > 0 && (
            <div className="space-y-1.5">
              <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ecommerce-text-muted">
                <Baby className="size-3.5 text-orange-500" aria-hidden />
                {byKey.get('agerange')?.displayName}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ageAttrs.map((attr) => (
                  <span
                    key={attr.id}
                    className="rounded-md bg-orange-500/10 px-2 py-0.5 text-xs font-medium text-orange-700 dark:text-orange-300"
                  >
                    {attr.displayName}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-auto space-y-1.5">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ecommerce-text-muted">
              <ShieldAlert
                className={cn(
                  'size-3.5',
                  hasCaution ? 'text-red-600' : 'text-emerald-600',
                )}
                aria-hidden
              />
              {byKey.get('fitandcare')?.displayName}
            </p>
            {safetyAttrs.length > 0 ? (
              <ul className="space-y-1">
                {safetyAttrs.map((attr) => (
                  <li
                    key={attr.id}
                    className="flex items-start gap-1.5 rounded-lg border border-red-500/25 bg-red-500/5 px-2 py-1.5 text-xs text-red-700 dark:text-red-300"
                  >
                    <AlertTriangle className="mt-0.5 size-3 shrink-0" aria-hidden />
                    <span className="leading-snug">{attr.displayName}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 px-2 py-1.5 text-xs text-emerald-800 dark:text-emerald-200">
                {t('cardNoSafetyWarnings')}
              </p>
            )}
          </div>
        </div>
      </Link>

      {cheapestVariant && !product.disableBuyButton && (
        <div className="border-t border-ecommerce-border p-3 pt-0 sm:p-4 sm:pt-0">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className={cn(
              'flex h-9 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors',
              isOutOfStock
                ? 'cursor-not-allowed bg-ecommerce-surface-hover text-ecommerce-text-muted'
                : 'bg-ecommerce-red text-white hover:bg-ecommerce-red/90',
            )}
          >
            <ShoppingCart className="size-4" aria-hidden />
            {tCommon('addToCart')}
          </button>
        </div>
      )}
    </motion.article>
  );
}
