'use client';

import {useMemo} from 'react';
import {useTranslations} from 'next-intl';
import {attributeTypeLabelKeys} from '@root/app/types/enums/AttributeType';
import {Baby} from 'lucide-react';
import {cn} from '@(home)/_lib/utils';
import type ProductAttributeDisplayModel from '@(home)/_types/Product/ProductAttributeDisplayModel';

interface AgeGuideFormProps {
  selectedAgeKeys: string[];
  selectedStyleKeys: string[];
  ageRangeAttributes: ProductAttributeDisplayModel[];
  styleAttributes: ProductAttributeDisplayModel[];
  hideSafetyWarnings: boolean;
  onToggleAge: (key: string) => void;
  onToggleStyle: (key: string) => void;
  onHideSafetyChange: (value: boolean) => void;
}

export function AgeGuideForm({
  selectedAgeKeys,
  selectedStyleKeys,
  ageRangeAttributes,
  styleAttributes,
  hideSafetyWarnings,
  onToggleAge,
  onToggleStyle,
  onHideSafetyChange,
}: Readonly<AgeGuideFormProps>) {
  const t = useTranslations('homepage.ageGuide');
  const translate = useTranslations();

  const sortedAgeAttributes = useMemo(
    () =>
      [...ageRangeAttributes].sort(
        (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
      ),
    [ageRangeAttributes],
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600">
          <Baby className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-ecommerce-text-primary">
            {t('formTitle')}
          </h2>
          <p className="mt-1 text-sm text-ecommerce-text-muted">
            {t('formSubtitle')}
          </p>
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ecommerce-text-muted">
          {t('quickAges')}
        </p>
        {sortedAgeAttributes.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {sortedAgeAttributes.map((attr) => {
              const selected = selectedAgeKeys.includes(attr.key);
              return (
                <button
                  key={attr.id}
                  type="button"
                  onClick={() => onToggleAge(attr.key)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-sm transition-colors',
                    selected
                      ? 'border-orange-500 bg-orange-500/10 text-orange-700 dark:text-orange-300'
                      : 'border-ecommerce-border bg-ecommerce-surface text-ecommerce-text-secondary hover:border-orange-400/50',
                  )}
                >
                  {attr.displayName}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-ecommerce-text-muted">{t('noAgeRanges')}</p>
        )}
      </div>

      {styleAttributes.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ecommerce-text-muted">
            {translate(attributeTypeLabelKeys[styleAttributes[0].attributeType])}
          </p>
          <div className="flex flex-wrap gap-2">
            {styleAttributes.map((style) => {
              const selected = selectedStyleKeys.includes(style.key);
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onToggleStyle(style.key)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-sm transition-colors',
                    selected
                      ? 'border-violet-500 bg-violet-500/10 text-violet-700 dark:text-violet-300'
                      : 'border-ecommerce-border bg-ecommerce-surface text-ecommerce-text-secondary hover:border-violet-400/50',
                  )}
                >
                  {style.displayName}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <label className="flex cursor-pointer items-start gap-2.5">
        <input
          type="checkbox"
          checked={hideSafetyWarnings}
          onChange={(e) => onHideSafetyChange(e.target.checked)}
          className="mt-1 size-4 rounded border-ecommerce-border text-ecommerce-red focus:ring-ecommerce-red/30"
        />
        <span className="text-sm text-ecommerce-text-secondary">
          {t('hideSafetyWarnings')}
        </span>
      </label>
    </div>
  );
}
