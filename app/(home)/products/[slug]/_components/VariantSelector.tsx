'use client';

import {useAttributeTypes} from '@root/app/types/useAttributeTypes';
import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import ProductAttributeDisplayModel from '../../../_types/Product/ProductAttributeDisplayModel';
import { getCheapestVariant } from '../../../_types/Product/ProductDisplayModel';
import type AttributeType from '@root/app/types/enums/AttributeType';
import { SizeGuideModal } from '@root/app/(home)/_components/ecommerce/size-guide-modal';
import { Ruler } from 'lucide-react';
import ProductVariantDisplayModel from '@root/app/(home)/_types/Product/ProductVariantDisplayModel';
import { getAvailableStock } from '@root/app/(home)/_types/Product/InventoryDisplayModel';

interface VariantOption {
  id: number;
  displayName: string;
  key: string;
  imagePreview?: ProductAttributeDisplayModel['imagePreview'];
}

interface AttributeTypeConfig {
  type: AttributeType;

  style: number;
}

interface VariantSelectorProps {
  variants: ProductVariantDisplayModel[];
  onVariantChange?: (selectedByType: Map<AttributeType, VariantOption | null>) => void;
}

function getUniqueAttributes(
  variants: ProductVariantDisplayModel[],
  attributeType: AttributeType
): VariantOption[] {
  const seen = new Set<string>();
  const result: VariantOption[] = [];

  for (const variant of variants) {
    for (const attr of variant.productAttributes ?? []) {
      if (attr.attributeType === attributeType && !seen.has(attr.key)) {
        seen.add(attr.key);
        result.push({
          id: attr.id,
          displayName: attr.displayName,
          key: attr.key,
          imagePreview: attr.imagePreview,
        });
      }
    }
  }

  return result.sort((a, b) => a.displayName.localeCompare(b.displayName));
}

function getAvailableKeys(
  variants: ProductVariantDisplayModel[],
  currentSelection: Map<AttributeType, VariantOption | null>,
  orderedTypes: AttributeType[],
  targetType: AttributeType
): Set<string> {
  const available = new Set<string>();
  const targetIndex = orderedTypes.indexOf(targetType);
  const selectedOptions = orderedTypes
    .slice(0, targetIndex)
    .map(type => [type, currentSelection.get(type)] as const)
    .filter((entry): entry is readonly [AttributeType, VariantOption] => entry[1] !== null);

  const inStockVariants = variants.filter(
    v =>
      getAvailableStock(v.productInventory) > 0 &&
      selectedOptions.every(([type, opt]) =>
        v.productAttributes?.some(
          attr => attr.attributeType === type && attr.key === opt.key,
        )
      ),
  );

  for (const v of inStockVariants) {
    for (const attr of v.productAttributes ?? []) {
      if (attr.attributeType === targetType) {
        available.add(attr.key);
      }
    }
  }
  return available;
}

function computeAutoSelection(
  variants: ProductVariantDisplayModel[],
  attributesByType: Map<AttributeType, VariantOption[]>,
  orderedTypes: AttributeType[],
  currentSelection: Map<AttributeType, VariantOption | null>,
  changedType: AttributeType,
  newValue: VariantOption
): Map<AttributeType, VariantOption | null> {
  // Build a partial selection with the changed value
  const partial = new Map<AttributeType, VariantOption | null>();
  for (const [type] of attributesByType) {
    partial.set(type, type === changedType ? newValue : currentSelection.get(type) ?? null);
  }

  // Prefer a variant that keeps the existing compatible selections.
  const selectedOptions = Array.from(partial.entries()).filter(
    ([, opt]) => opt !== null,
  ) as Array<[AttributeType, VariantOption]>;

  const fullyMatchingVariant = variants.find(v =>
    getAvailableStock(v.productInventory) > 0 &&
    selectedOptions.every(([type, opt]) =>
      v.productAttributes?.some(
        attr => attr.attributeType === type && attr.key === opt.key,
      )
    )
  );

  if (fullyMatchingVariant) {
    return partial;
  }

  const preceding = orderedTypes.slice(0, orderedTypes.indexOf(changedType));
  const matchingVariant = variants.find(v =>
    getAvailableStock(v.productInventory) > 0 &&
    preceding.every(type => !partial.get(type) ||
      v.productAttributes?.some(a => a.attributeType === type && a.key === partial.get(type)?.key)) &&
    v.productAttributes?.some(
      attr => attr.attributeType === changedType && attr.key === newValue.key,
    )
  );

  if (matchingVariant) {
    // Use this variant's attributes for all types
    for (const [type, options] of attributesByType) {
      if (type === changedType) continue;
      const matchAttr = matchingVariant.productAttributes?.find(
        attr => attr.attributeType === type
      );
      if (!matchAttr) partial.set(type, null);
      else {
        const opt = options.find(o => o.key === matchAttr.key);
        if (opt) partial.set(type, opt);
      }
    }
  } else {
    // No matching variant — try to find compatible options for other types
    for (const [type, options] of attributesByType) {
      if (type === changedType) continue;
      const available = getAvailableKeys(variants, partial, orderedTypes, type);
      const current = partial.get(type);
      if (current && !available.has(current.key)) {
        const firstAvailable = options.find(o => available.has(o.key));
        partial.set(type, firstAvailable ?? null);
      }
    }
  }

  return partial;
}

export default function VariantSelector({ variants, onVariantChange }: Readonly<VariantSelectorProps>) {
  const t = useTranslations();
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const {label: typeLabel, keyFor, byId} = useAttributeTypes();
  // Derive dimensions from the SKU data even while type names are loading.
  const attributesByType = useMemo(() => {
    const ids = new Set(variants.flatMap(v => (v.productAttributes ?? []).map(a => a.attributeType)));
    const map = new Map<AttributeType, VariantOption[]>();
    for (const type of ids) {
      const options = getUniqueAttributes(variants, type);
      if (options.length) map.set(type, options);
    }
    return map;
  }, [variants]);
  const configs = useMemo(() => {
    return [...attributesByType.keys()]
      .filter(id => !byId.has(id) || (byId.get(id)?.isEnabled && byId.get(id)?.isVariant))
      .sort((a,b) => (byId.get(a)?.displayOrder ?? 0) - (byId.get(b)?.displayOrder ?? 0))
      .map<AttributeTypeConfig>(type => ({type, style: byId.get(type)?.displayType ?? 2}));
  }, [attributesByType, byId]);

  const [selectedByType, setSelectedByType] = useState<Map<AttributeType, VariantOption | null>>(() => {
    const initial = new Map<AttributeType, VariantOption | null>();
    const cheapest = getCheapestVariant(variants);
    for (const [type, options] of attributesByType) {
      const matchAttr = cheapest?.productAttributes?.find(attr => attr.attributeType === type);
      const matchOpt = matchAttr ? options.find(o => o.key === matchAttr.key) : null;
      initial.set(type, matchOpt ?? null);
    }
    return initial;
  });

  useEffect(() => {
    setSelectedByType(() => {
      const initial = new Map<AttributeType, VariantOption | null>();
      const cheapest = getCheapestVariant(variants);
      for (const [type, options] of attributesByType) {
        const matchAttr = cheapest?.productAttributes?.find(attr => attr.attributeType === type);
        const matchOpt = matchAttr ? options.find(o => o.key === matchAttr.key) : null;
        initial.set(type, matchOpt ?? null);
      }
      return initial;
    });
  }, [attributesByType, variants]);

  if (attributesByType.size === 0) return null;
  const orderedTypes = configs
    .map(config => config.type)
    .filter(type => attributesByType.has(type));

  const selectedEntries = configs
    .filter(config => attributesByType.has(config.type))
    .map(config => ({
      type: config.type,
      label: typeLabel(config.type),
      value: selectedByType.get(config.type)?.displayName ?? null,
    }))
    .filter(e => e.value);

  return (
    <>
      {configs.map((config) => {
        const options = attributesByType.get(config.type);
        if (!options || options.length === 0) return null;

        const selected = selectedByType.get(config.type) ?? null;
        const label = typeLabel(config.type);

        const available = getAvailableKeys(variants, selectedByType, orderedTypes, config.type);
        const choose = (opt: VariantOption) => {
          if (!available.has(opt.key)) return;
          const next = computeAutoSelection(variants, attributesByType, orderedTypes, selectedByType, config.type, opt);
          setSelectedByType(next);
          onVariantChange?.(next);
        };

        if (config.style === 3) {
          return (
            <div key={config.type} className="mt-5">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="text-sm font-medium text-ecommerce-text-primary">{label}</span>
                <span className="text-xs text-ecommerce-text-muted">:</span>
                <span className="text-sm text-ecommerce-text-secondary">{selected?.displayName}</span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {options.map((opt) => {
                  const isAvailable = available.has(opt.key);
                  return (
                    <button
                      type='button'
                      key={opt.id}
                      aria-pressed={selected?.id === opt.id}
                      onClick={() => choose(opt)}
                      className={`w-8 h-8 rounded-full border-2 transition-all duration-200 ${!isAvailable
                        ? 'opacity-30 cursor-not-allowed border-ecommerce-border'
                        : selected?.id === opt.id
                          ? 'border-ecommerce-red ring-2 ring-ecommerce-red/20 scale-120 hover:scale-120'
                          : 'border-ecommerce-border hover:border-ecommerce-text-muted hover:scale-120'
                        }`}
                      style={{ backgroundColor: /^#[0-9a-f]{6}$/i.test(opt.key) ? opt.key : 'var(--' + opt.key + ', ' + opt.key + ')' }}
                      aria-label={opt.displayName}
                      title={opt.displayName}
                      disabled={!isAvailable}
                    />
                  );
                })}
              </div>
            </div>
          );
        }

        return (
          <div key={config.type} className="mt-4">
            <div className="flex justify-between gap-2 mb-2.5">
              {/* make seperate between div and button */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-ecommerce-text-primary">{label}</span>
                <span className="text-xs text-ecommerce-text-muted">:</span>
                <span className="text-sm text-ecommerce-text-secondary">{selected?.displayName}</span>
              </div>
              {/* Size Guide Button */}
              {keyFor(config.type) === 'size' &&
                (
                  <button
                    type='button'
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="text-xs text-ecommerce-purple hover:text-ecommerce-purple/80 hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <Ruler size={12} />
                    {t('homepage.quickView.sizeGuide')}
                  </button>
                )
              }
            </div>
            {config.style === 1 ? (
              <select aria-label={label} value={selected?.id ?? ''}
                className="w-full rounded-lg border border-ecommerce-border p-2 text-sm"
                onChange={event => {
                  const option = options.find(o => o.id === Number(event.target.value));
                  if (option) choose(option);
                }}>
                {!selected && <option value="" disabled>—</option>}
                {options.map(opt => <option key={opt.id} value={opt.id} disabled={!available.has(opt.key)}>
                  {opt.displayName}
                </option>)}
              </select>
            ) : <div className="flex gap-2 flex-wrap">
              {options.map((opt) => {
                const isAvailable = available.has(opt.key);
                return (
                  <button
                    type='button'
                    key={opt.id}
                    aria-pressed={selected?.id === opt.id}
                      onClick={() => choose(opt)}
                    className={`h-9 min-w-[36px] px-3 rounded-lg border text-sm font-medium transition-all duration-200 ${!isAvailable
                      ? 'opacity-30 cursor-not-allowed border-ecommerce-border text-ecommerce-text-muted line-through'
                      : selected?.id === opt.id
                        ? 'border-ecommerce-red bg-ecommerce-red/5 text-ecommerce-red'
                        : 'border-ecommerce-border text-ecommerce-text-secondary hover:border-ecommerce-text-muted hover:bg-ecommerce-surface-hover'
                      }`}
                    disabled={!isAvailable}
                  >
                    {config.style === 4 && (opt.imagePreview?.thumbnailFullPath || opt.imagePreview?.fullPath) &&
                      <img alt="" className="inline-block size-7 rounded object-cover me-2"
                        src={opt.imagePreview.thumbnailFullPath || opt.imagePreview.fullPath} />}
                    {opt.displayName}
                  </button>
                );
              })}
            </div>}

            <SizeGuideModal open={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />
          </div>

        );
      })}

      {/* Selected attributes summary */}
      {selectedEntries.length > 0 && (
        <div className="mt-3 px-3 py-2 rounded-lg bg-ecommerce-surface-hover/60 border border-ecommerce-border/40">
          {selectedEntries.map((entry, i) => (
            <span key={entry.type}>
              {i > 0 && <span className="text-xs text-ecommerce-text-muted mx-1">/</span>}
              {entry.label && <span className="text-sm text-ecommerce-text-muted">{entry.label}: </span>}
              <span className="text-sm text-ecommerce-text-secondary font-bold">{entry.value}</span>
            </span>
          ))}
        </div>
      )}
    </>
  );
}
