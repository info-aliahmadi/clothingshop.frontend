'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import MeasureType from '@root/app/types/enums/MeasureType';
import MeasureTypeViewer from '@root/utils/MeasureTypeViewer';
import CurrencyViewer from '@root/utils/CurrencyViewer';

interface QuantitySelectorProps {
  measureType: MeasureType;
  // Callers without product currency metadata retain the existing display default.
  currency?: import('@root/app/types/enums/CurrencyTypes').default;
  displayStockQuantity: boolean;
  maxQuantity: number;
  price?: number;
  quantity?: number;
  onQuantityChange?: (quantity: number) => void;
  allowedQuantities?: boolean;
  orderMinimumQuantity?: number;
  orderMaximumQuantity?: number;
}

export default function QuantitySelector({
  measureType,
  currency,
  maxQuantity,
  displayStockQuantity,
  price = 0,
  quantity: controlledQuantity,
  onQuantityChange,
  allowedQuantities = false,
  orderMinimumQuantity = 1,
  orderMaximumQuantity = 9999,
}: Readonly<QuantitySelectorProps>) {
  const {currencyType: shopCurrency} = useShopSettings();
  const minQty = allowedQuantities ? Math.max(1, orderMinimumQuantity) : 1;
  const effectiveMax = allowedQuantities
    ? Math.min(maxQuantity, orderMaximumQuantity)
    : maxQuantity;

  const [internalQuantity, setInternalQuantity] = useState(minQty);
  const quantity = controlledQuantity ?? internalQuantity;
  const setQuantity = (q: number) => {
    if (onQuantityChange) {
      onQuantityChange(q);
    } else {
      setInternalQuantity(q);
    }
  };
  const t = useTranslations('');

  return (
    <div className="flex items-center gap-4 mt-5">
      <span className="text-sm font-medium text-ecommerce-text-primary"> {t('homepage.productDetail.quantity')}</span>
      <div className="flex items-center border border-ecommerce-border rounded-xl overflow-hidden">
        <button
          type='button'
          className="w-11 h-11 flex items-center justify-center hover:bg-ecommerce-surface-hover transition-colors"
          onClick={() => setQuantity(Math.max(minQty, quantity - 1))}
          disabled={quantity <= minQty}
        >
          <Minus size={18} />
        </button>
        <span className="w-12 text-center text-base font-semibold countdown-digit">{quantity}</span>
        <button
          type='button'
          className="w-11 h-11 flex items-center justify-center hover:bg-ecommerce-surface-hover transition-colors"
          onClick={() => setQuantity(Math.min(effectiveMax, quantity + 1))}
          disabled={quantity >= effectiveMax}
        >
          <Plus size={18} />
        </button>
        {/* {displayStockQuantity && maxQuantity > 0 && (
          <span className="ms-2 text-xs text-ecommerce-text-muted">
            {MeasureTypeViewer(maxQuantity, measureType)} {t('homepage.common.remaining')}
          </span>
        )} */}
      </div>
      {/* calculate and display total */}
      <span className="text-sm text-ecommerce-text-muted">
        {t('homepage.cart.total')}: <span className="font-bold text-ecommerce-text-primary">{CurrencyViewer(quantity * price, currency || shopCurrency)}</span>
      </span>
    </div>
  );
}
