'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { X, ShoppingCart, GitCompareArrows, Package } from 'lucide-react';
import { StarRating } from '../ui/star-rating';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { Button } from '../ui/button';
import { useCompareStore, useCartStore } from '../../_lib/store';
import { useAddToCart } from '../../_hooks/use-cart-queries';
import { GetImage, productPath } from '../../_lib/utils';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import CONFIG from '@root/config';
import type CompareItem from '../../_types/Product/CompareItem';
import AttributeType, {
  attributeTypeLabelKeys,
} from '@root/app/types/enums/AttributeType';
import type ProductAttributeDisplayModel from '../../_types/Product/ProductAttributeDisplayModel';

const labelCellClass =
  'sticky start-0 z-20 py-3 sm:py-3.5 px-3 sm:px-3.5 text-xs sm:text-sm font-semibold text-ecommerce-text-muted uppercase tracking-wider whitespace-nowrap w-[5.5rem] sm:w-32 min-w-[5.5rem] sm:min-w-[8rem] align-top bg-white dark:bg-ecommerce-surface border-e border-ecommerce-border';

const productColClass =
  'min-w-[9.5rem] sm:min-w-[11rem] w-[9.5rem] sm:w-auto max-w-[11rem] sm:max-w-[14rem]';

function collectAttributes(item: CompareItem): ProductAttributeDisplayModel[] {
  const variantAttrs = item.variant?.productAttributes ?? [];
  const productAttrs = item.attributes ?? [];
  return [...variantAttrs, ...productAttrs];
}

function getAttributeTypes(items: CompareItem[]): AttributeType[] {
  const order = new Map<AttributeType, number>();

  for (const item of items) {
    for (const attr of collectAttributes(item)) {
      const current = order.get(attr.attributeType);
      if (current === undefined || attr.displayOrder < current) {
        order.set(attr.attributeType, attr.displayOrder ?? 0);
      }
    }
  }

  return [...order.entries()]
    .sort((a, b) => a[1] - b[1] || Number(a[0]) - Number(b[0]))
    .map(([type]) => type);
}

function getAttributeValue(
  item: CompareItem,
  type: AttributeType,
): string | null {
  const fromVariant =
    item.variant?.productAttributes?.filter((a) => a.attributeType === type) ??
    [];
  if (fromVariant.length > 0) {
    return fromVariant.map((a) => a.displayName).filter(Boolean).join(', ');
  }

  const fromProduct =
    item.attributes?.filter((a) => a.attributeType === type) ?? [];
  if (fromProduct.length > 0) {
    return fromProduct.map((a) => a.displayName).filter(Boolean).join(', ');
  }

  return null;
}

function ComparisonRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <tr className="border-b border-ecommerce-border last:border-b-0">
      <td className={labelCellClass}>{label}</td>
      {children}
    </tr>
  );
}

function ComparisonCell({
  children,
  align = 'center',
}: {
  children: React.ReactNode;
  align?: 'center' | 'start';
}) {
  return (
    <td className={`py-3 sm:py-3.5 px-2.5 sm:px-3.5 align-middle ${productColClass}`}>
      <div
        className={`flex ${align === 'center' ? 'items-center justify-center text-center' : 'items-start justify-start text-start'}`}
      >
        {children}
      </div>
    </td>
  );
}

function ProductHeader({
  item,
  onRemove,
  removeLabel,
  onNavigate,
}: {
  item: CompareItem;
  onRemove: () => void;
  removeLabel: string;
  onNavigate: () => void;
}) {
  return (
    <th className={`relative p-2 sm:p-3 align-bottom ${productColClass}`}>
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={onRemove}
          className="absolute top-1 end-1 z-10 w-8 h-8 rounded-full bg-ecommerce-surface-hover dark:bg-[#252836] flex items-center justify-center hover:bg-ecommerce-red hover:text-white transition-colors text-ecommerce-text-muted touch-manipulation"
          aria-label={removeLabel}
        >
          <X size={12} />
        </button>
        <Link
          href={productPath(item)}
          onClick={onNavigate}
          className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ecommerce-purple/40"
        >
          <img
            src={GetImage(item.image, true)}
            alt={item.name}
            className="w-16 h-16 sm:w-24 sm:h-24 rounded-xl object-cover border border-ecommerce-border hover:opacity-90 transition-opacity"
          />
        </Link>
      </div>
    </th>
  );
}

export function CompareDrawer() {
  const { items, removeItem, clearAll, isCompareOpen, setCompareOpen } =
    useCompareStore();
  const addToCart = useAddToCart();
  const t = useTranslations();

  const attributeTypes = useMemo(() => getAttributeTypes(items), [items]);

  const getAttributeLabel = (type: AttributeType) => {
    const key = attributeTypeLabelKeys[type];
    if (key) {
      const label = t(key);
      if (label && label !== key) return label;
    }
    return AttributeType[type] ?? String(type);
  };

  const handleAddToCart = (item: CompareItem) => {
    addToCart.mutate({
      id: item.id,
      name: item.name,
      variant: item.variant,
      image: item.image,
      categories: item.categories,
    } as any);
    toast.success(t('homepage.cart.itemAdded', { name: item.name }), {
      description: `${CurrencyViewer(item.variant.sellPrice, CONFIG.DEFAULT_CURRENCY)}`,
      action: {
        label: t('homepage.cart.viewCart'),
        onClick: () => useCartStore.getState().setCartOpen(true),
      },
    });
  };

  const closeDrawer = () => setCompareOpen(false);

  return (
    <Sheet open={isCompareOpen} onOpenChange={setCompareOpen}>
      <SheetContent
        side="bottom"
        className="gap-0 p-0 flex flex-col w-full max-w-none inset-x-0 rounded-t-2xl sm:rounded-t-3xl border-t border-ecommerce-border bg-white dark:bg-ecommerce-surface h-[min(92dvh,100%)] max-h-[92dvh] sm:max-h-[85vh] [&>button]:left-auto [&>button]:right-3 [&>button]:top-3 [&>button]:z-30 rtl:[&>button]:right-auto rtl:[&>button]:left-3"
      >
        <div className="flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden>
          <div className="h-1 w-10 rounded-full bg-ecommerce-border" />
        </div>

        <SheetHeader className="px-3 sm:px-6 pt-1 pb-3 sm:pb-4 border-b border-ecommerce-border shrink-0 space-y-0 text-start">
          <div className="flex items-center justify-between gap-2 pe-10">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-ecommerce-purple/10 flex items-center justify-center shrink-0">
                <GitCompareArrows size={18} className="text-ecommerce-purple" />
              </div>
              <SheetTitle className="text-base sm:text-lg font-bold text-ecommerce-text-primary truncate">
                {t('homepage.compare.title')}
              </SheetTitle>
              {items.length > 0 && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-ecommerce-purple/10 text-ecommerce-purple shrink-0">
                  {items.length}/4
                </span>
              )}
            </div>
            {items.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAll}
                className="h-9 px-3 text-sm text-ecommerce-text-muted hover:text-ecommerce-red hover:bg-ecommerce-red/5 rounded-lg shrink-0"
              >
                {t('homepage.compare.clearAll')}
              </Button>
            )}
          </div>
        </SheetHeader>

        <div className="flex-1 min-h-0 overflow-hidden pb-[env(safe-area-inset-bottom,0px)]">
          {items.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-16 px-4 text-center h-full"
            >
              <div className="w-16 h-16 rounded-2xl bg-ecommerce-surface-hover dark:bg-[#252836] flex items-center justify-center mb-4">
                <GitCompareArrows size={28} className="text-ecommerce-text-muted" />
              </div>
              <h3 className="text-base font-semibold text-ecommerce-text-primary mb-1">
                {t('homepage.compare.empty')}
              </h3>
              <p className="text-sm text-ecommerce-text-muted max-w-[240px]">
                {t('homepage.compare.emptyDesc')}
              </p>
            </motion.div>
          ) : (
            <div className="h-full overflow-auto overscroll-contain touch-pan-x touch-pan-y">
              <div className="min-w-0 p-3 sm:p-6">
                <table className="border-separate border-spacing-0 w-max min-w-full">
                  <thead>
                    <tr>
                      <th
                        className={`${labelCellClass} top-0 z-30 border-b border-ecommerce-border`}
                      />
                      {items.map((item) => (
                        <ProductHeader
                          key={item.variant.id}
                          item={item}
                          onRemove={() => removeItem(item.variant.id)}
                          removeLabel={t('homepage.compare.remove')}
                          onNavigate={closeDrawer}
                        />
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <ComparisonRow label={t('homepage.compare.name')}>
                      {items.map((item) => (
                        <ComparisonCell key={item.variant.id}>
                          <Link
                            href={productPath(item)}
                            onClick={closeDrawer}
                            className="text-sm sm:text-base font-semibold text-ecommerce-text-primary leading-snug line-clamp-3 hover:text-ecommerce-purple hover:underline underline-offset-2 transition-colors"
                          >
                            {item.name}
                          </Link>
                        </ComparisonCell>
                      ))}
                    </ComparisonRow>

                    <ComparisonRow label={t('homepage.compare.price')}>
                      {items.map((item) => (
                        <ComparisonCell key={item.variant.id}>
                          <div className="flex flex-col items-center gap-0.5">
                            <span className="text-sm sm:text-base font-bold text-ecommerce-text-primary">
                              {CurrencyViewer(
                                item.variant.sellPrice,
                                CONFIG.DEFAULT_CURRENCY,
                              )}
                            </span>
                            {item.variant.oldSellPrice &&
                              item.variant.oldSellPrice >
                                item.variant.sellPrice && (
                                <span className="text-xs text-ecommerce-text-muted line-through">
                                  {CurrencyViewer(
                                    item.variant.oldSellPrice,
                                    CONFIG.DEFAULT_CURRENCY,
                                  )}
                                </span>
                              )}
                          </div>
                        </ComparisonCell>
                      ))}
                    </ComparisonRow>

                    <ComparisonRow label={t('homepage.compare.rating')}>
                      {items.map((item) => (
                        <ComparisonCell key={item.variant.id}>
                          <div className="flex flex-col items-center gap-0.5">
                            <StarRating rating={item.rating} size={16} />
                            <span className="text-sm text-ecommerce-text-muted">
                              {item.rating} ({item.reviewCount})
                            </span>
                          </div>
                        </ComparisonCell>
                      ))}
                    </ComparisonRow>

                    <ComparisonRow label={t('homepage.compare.category')}>
                      {items.map((item) => (
                        <ComparisonCell key={item.variant.id}>
                          <span className="text-sm font-medium text-ecommerce-text-secondary line-clamp-2">
                            {item.categories?.[0]?.name || '—'}
                          </span>
                        </ComparisonCell>
                      ))}
                    </ComparisonRow>

                    {attributeTypes.map((type) => (
                      <ComparisonRow key={type} label={getAttributeLabel(type)}>
                        {items.map((item) => {
                          const value = getAttributeValue(item, type);
                          return (
                            <ComparisonCell key={item.variant.id}>
                              <span className="text-sm font-medium text-ecommerce-text-secondary line-clamp-3">
                                {value || '—'}
                              </span>
                            </ComparisonCell>
                          );
                        })}
                      </ComparisonRow>
                    ))}

                    <ComparisonRow label={t('homepage.compare.stock')}>
                      {items.map((item) => (
                        <ComparisonCell key={item.variant.id}>
                          <span
                            className={`text-xs sm:text-sm font-medium px-2 py-1 rounded-md whitespace-nowrap ${
                              item.stock === 0
                                ? 'bg-ecommerce-red/10 text-ecommerce-red'
                                : item.stock < 10
                                  ? 'bg-ecommerce-amber/10 text-ecommerce-amber'
                                  : 'bg-ecommerce-emerald/10 text-ecommerce-emerald'
                            }`}
                          >
                            {item.stock === 0
                              ? t('homepage.common.outOfStock')
                              : item.stock < 10
                                ? t('homepage.common.onlyLeft', {
                                    count: item.stock,
                                  })
                                : t('homepage.common.inStock')}
                          </span>
                        </ComparisonCell>
                      ))}
                    </ComparisonRow>

                    <ComparisonRow label={t('homepage.compare.sku')}>
                      {items.map((item) => (
                        <ComparisonCell key={item.variant.id}>
                          <span className="text-xs sm:text-sm text-ecommerce-text-muted font-mono break-all">
                            {item.variant.sku || (
                              <span className="inline-flex items-center gap-1">
                                <Package size={12} />
                                N/A
                              </span>
                            )}
                          </span>
                        </ComparisonCell>
                      ))}
                    </ComparisonRow>

                    <ComparisonRow label={t('homepage.compare.description')}>
                      {items.map((item) => (
                        <ComparisonCell key={item.variant.id} align="start">
                          <div
                            className="text-xs sm:text-sm text-ecommerce-text-muted leading-relaxed line-clamp-5 w-full [&_*]:text-inherit"
                            dangerouslySetInnerHTML={{
                              __html: item.description || '—',
                            }}
                          />
                        </ComparisonCell>
                      ))}
                    </ComparisonRow>

                    <ComparisonRow label={t('homepage.compare.addToCart')}>
                      {items.map((item) => (
                        <ComparisonCell key={item.variant.id}>
                          <Button
                            size="sm"
                            onClick={() => handleAddToCart(item)}
                            disabled={item.stock === 0}
                            className="h-10 px-3 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white rounded-lg text-xs sm:text-sm font-medium gap-1.5 transition-all active:scale-95 disabled:opacity-50 touch-manipulation w-full max-w-[10rem]"
                          >
                            <ShoppingCart size={16} className="shrink-0" />
                            <span className="truncate">
                              {t('homepage.compare.addToCart')}
                            </span>
                          </Button>
                        </ComparisonCell>
                      ))}
                    </ComparisonRow>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
