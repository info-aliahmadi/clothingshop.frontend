'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import React, {useCallback, useMemo, useState} from 'react';
import {useLocale} from 'next-intl';
import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';
import {GetCurrencySymbol} from '@root/utils/CurrencyViewer';
import {cn} from '../../_lib/utils';
import {Input} from '../ui/input';

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** Convert Persian/Arabic-Indic digits to Latin 0-9. */
function toLatinDigits(input: string): string {
  return input.replace(/[۰-۹٠-٩]/g, (d) => {
    const p = PERSIAN_DIGITS.indexOf(d);
    if (p >= 0) return String(p);
    const a = ARABIC_DIGITS.indexOf(d);
    return a >= 0 ? String(a) : d;
  });
}

/**
 * Strip grouping marks (Western `,`, Persian/Arabic `٬`) and normalize digits
 * so "۲٬۵۰۰٬۰۰۰" / "2,500,000" → "2500000".
 */
function toRawNumeric(input: string, allowDecimals: boolean): string {
  let raw = toLatinDigits(input)
    .replace(/[٬,،\u066C\s]/g, '')
    .replace(/٫/g, '.'); // Arabic decimal separator → .

  if (!allowDecimals) {
    raw = raw.replace(/\./g, '');
  }

  return raw;
}

function intlLocaleFor(appLocale: string): string {
  switch (appLocale) {
    case 'fa':
      return 'fa-IR';
    case 'ar':
      return 'ar';
    default:
      return 'en-US';
  }
}

/** Group integer digits: "2500000" → "۲٬۵۰۰٬۰۰۰" (fa) / "2,500,000" (en). */
function formatIntegerPart(intDigits: string, locale: string): string {
  if (intDigits === '') return '';
  // Preserve a lone "0" while typing; avoid BigInt on empty.
  const normalized = intDigits.replace(/^0+(?=\d)/, '') || '0';
  return new Intl.NumberFormat(locale, {useGrouping: true}).format(
    Number(normalized),
  );
}

export interface CurrencyInputProps
  extends Omit<
    React.ComponentProps<'input'>,
    'onChange' | 'value' | 'type' | 'inputMode'
  > {
  /** Controlled value. Empty string / null / undefined shows a blank field. */
  value?: string | number | null;
  /**
   * Parsed amount. `null` when the field is cleared (empty).
   * Integer currencies never emit fractional values.
   */
  onChange?: (value: number | null) => void;
  currencyType?: CurrencyTypes;
  /** Leading currency symbol (hidden when currency is None). Default true. */
  showSymbol?: boolean;
  error?: boolean;
}

/**
 * Storefront amount input with live thousand separators.
 * fa/ar: Persian/Arabic digits + `٬` (e.g. ۲٬۵۰۰٬۰۰۰).
 * en: Western digits + `,` (e.g. 2,500,000).
 */
const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  (
    {
      value: propValue = '',
      onChange,
      currencyType: suppliedCurrency,
      showSymbol = true,
      error = false,
      className,
      disabled,
      id,
      placeholder,
      ...other
    },
    ref,
  ) => {
  const {currencyType: shopCurrency} = useShopSettings();
  const currencyType = suppliedCurrency ?? shopCurrency;
    const appLocale = useLocale();
    const numberLocale = useMemo(
      () => intlLocaleFor(appLocale),
      [appLocale],
    );

    const [internalValue, setInternalValue] = useState('');
    const [isFocused, setIsFocused] = useState(false);

    const shouldAllowDecimals =
      currencyType === CurrencyTypes.Dollar ||
      currencyType === CurrencyTypes.Euro;

    const withSymbol =
      showSymbol && currencyType !== CurrencyTypes.None;

    const formatDisplay = useCallback(
      (raw: string) => {
        if (!raw && raw !== '0') return '';

        if (shouldAllowDecimals) {
          const parts = raw.split('.');
          const intFormatted = formatIntegerPart(parts[0] ?? '', numberLocale);
          if (parts.length > 1) {
            // Keep typed decimal digits in Latin; grouping only on the integer side.
            const dec = parts[1].replace(/\D/g, '').slice(0, 2);
            const decSep = numberLocale.startsWith('fa') ? '٫' : '.';
            return `${intFormatted}${decSep}${dec}`;
          }
          // Preserve trailing decimal while typing ("12.")
          if (raw.endsWith('.')) {
            const decSep = numberLocale.startsWith('fa') ? '٫' : '.';
            return `${intFormatted}${decSep}`;
          }
          return intFormatted;
        }

        return formatIntegerPart(raw, numberLocale);
      },
      [numberLocale, shouldAllowDecimals],
    );

    const handleChange = useCallback(
      (event: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = toRawNumeric(
          event.target.value,
          shouldAllowDecimals,
        );
        const numberRegex = shouldAllowDecimals ? /^\d*\.?\d*$/ : /^\d*$/;

        if (rawValue === '') {
          setInternalValue('');
          onChange?.(null);
          return;
        }

        if (!numberRegex.test(rawValue)) return;

        setInternalValue(rawValue);
        const parsed = parseFloat(rawValue);
        onChange?.(Number.isFinite(parsed) ? parsed : null);
      },
      [onChange, shouldAllowDecimals],
    );

    React.useEffect(() => {
      if (isFocused) return;
      if (propValue === null || propValue === undefined || propValue === '') {
        setInternalValue('');
        return;
      }
      setInternalValue(
        typeof propValue === 'number' ? String(propValue) : String(propValue),
      );
    }, [propValue, isFocused]);

    const symbol = GetCurrencySymbol(currencyType);

    return (
      <div className="relative w-full">
        {withSymbol && (
          <span
            className="pointer-events-none absolute start-3 top-1/2 z-10 -translate-y-1/2 text-xs text-ecommerce-text-muted"
            aria-hidden>
            {symbol}
          </span>
        )}
        <Input
          {...other}
          id={id}
          ref={ref}
          disabled={disabled}
          placeholder={placeholder}
          value={formatDisplay(internalValue)}
          onChange={handleChange}
          onFocus={(e) => {
            setIsFocused(true);
            other.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            other.onBlur?.(e);
          }}
          inputMode={shouldAllowDecimals ? 'decimal' : 'numeric'}
          aria-invalid={error || undefined}
          className={cn(
            withSymbol && 'ps-10',
            'text-ecommerce-text-primary',
            error && 'border-destructive aria-invalid:border-destructive',
            className,
          )}
        />
      </div>
    );
  },
);

CurrencyInput.displayName = 'CurrencyInput';

export default CurrencyInput;
