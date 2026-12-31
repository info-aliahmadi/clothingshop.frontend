'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import {useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import {Checkbox} from '../ui/checkbox';
import {Label} from '../ui/label';
import {Slider} from '../ui/slider';
import CurrencyInput from './CurrencyInput';

export interface PriceRangeSliderProps {
  value: [number, number];
  onValueChange: (value: [number, number]) => void;
  onCommit?: (value: [number, number]) => void;
  min?: number;
  max: number;
  step: number;
  disabled?: boolean;
  minStepsBetweenThumbs?: number;
  showDiscount?: boolean;
  discountChecked?: boolean;
  onDiscountChange?: (checked: boolean) => void;
  discountLabel?: string;
  className?: string;
}

export function PriceRangeSlider({
  value,
  onValueChange,
  onCommit,
  min = 0,
  max,
  step,
  disabled = false,
  minStepsBetweenThumbs,
  showDiscount = false,
  discountChecked = false,
  onDiscountChange,
  discountLabel,
  className,
}: Readonly<PriceRangeSliderProps>) {
  const {currencyType: shopCurrency} = useShopSettings();
  const t = useTranslations();
  const [internalValue, setInternalValue] = useState<[number, number]>(value);

  useEffect(() => {
    setInternalValue(value);
  }, [value[0], value[1]]);

  const handleSliderChange = (v: number[]) => {
    const next: [number, number] = [v[0], v[1]];
    setInternalValue(next);
    onValueChange(next);
  };

  const handleSliderCommit = (v: number[]) => {
    const next: [number, number] = [v[0], v[1]];
    setInternalValue(next);
    onValueChange(next);
    onCommit?.(next);
  };

  const applyRange = (next: [number, number]) => {
    setInternalValue(next);
    onValueChange(next);
    onCommit?.(next);
  };

  const handleMinChange = (raw: number | null) => {
    const numVal = raw == null ? min : Math.max(min, Math.min(raw, internalValue[1]));
    applyRange([numVal, internalValue[1]]);
  };

  const handleMaxChange = (raw: number | null) => {
    const numVal = raw == null ? max : Math.min(max, Math.max(raw, internalValue[0]));
    applyRange([internalValue[0], numVal]);
  };

  const inputClassName =
    'h-9 rounded-lg bg-ecommerce-surface border-ecommerce-border text-sm focus-visible:ring-ecommerce-red/30';

  return (
    <div className={(className || '') + ' rtl-direction'}>
      <div className="flex items-center justify-between text-sm pb-2">
        <span className="text-ecommerce-text-primary font-medium">
          {CurrencyViewer(internalValue[1], shopCurrency)}
        </span>
        <span className="text-ecommerce-text-primary font-medium">
          {CurrencyViewer(internalValue[0], shopCurrency)}
        </span>
      </div>
      <Slider
        value={internalValue}
        onValueChange={handleSliderChange}
        onValueCommit={handleSliderCommit}
        min={min}
        max={max}
        step={step}
        minStepsBetweenThumbs={minStepsBetweenThumbs}
        disabled={disabled}
        className="w-full"
      />
      <div className="flex items-center gap-2 pt-3">
        <div className="flex-1">
          <Label className="text-[10px] text-ecommerce-text-muted uppercase tracking-wider mb-1 block">
            {t('homepage.catalog.priceMax')}
          </Label>
          <CurrencyInput
            value={internalValue[1]}
            onChange={handleMaxChange}
            className={inputClassName}
            disabled={disabled}
          />
        </div>
        <span className="text-ecommerce-text-muted mt-4">–</span>
        <div className="flex-1">
          <Label className="text-[10px] text-ecommerce-text-muted uppercase tracking-wider mb-1 block">
            {t('homepage.catalog.priceMin')}
          </Label>
          <CurrencyInput
            value={internalValue[0]}
            onChange={handleMinChange}
            className={inputClassName}
            disabled={disabled}
          />
        </div>
      </div>
      {showDiscount && (
        <label className="flex items-center gap-2.5 cursor-pointer group pt-2">
          <Checkbox
            checked={discountChecked}
            onCheckedChange={(checked) => onDiscountChange?.(checked === true)}
            className="rounded-md data-[state=checked]:bg-ecommerce-red data-[state=checked]:border-ecommerce-red"
          />
          <span className="text-sm text-ecommerce-text-secondary group-hover:text-ecommerce-text-primary transition-colors">
            {discountLabel}
          </span>
        </label>
      )}
    </div>
  );
}
