'use client';

import {useMemo, type ComponentType} from 'react';
import {useTranslations} from 'next-intl';
import {
  Palette,
  Ruler,
  Scale,
  MoveHorizontal,
  ArrowLeftRight,
  MoveVertical,
  Layers,
  Shapes,
  Award,
  Box,
  Baby,
  CalendarDays,
  Shirt,
  ShieldAlert,
  type LucideProps,
} from 'lucide-react';
import AttributeType, {attributeTypeLabelKeys} from '@root/app/types/enums/AttributeType';
import type ProductAttributeDisplayModel from '../../../_types/Product/ProductAttributeDisplayModel';

type LucideIcon = ComponentType<LucideProps>;

const HIDDEN_ATTRIBUTE_TYPES = new Set<AttributeType>([AttributeType.Style]);

/** Fixed storefront order — never depends on API array order or displayOrder. */
const ATTRIBUTE_DISPLAY_ORDER: AttributeType[] = [
  AttributeType.AgeRange,
  AttributeType.FitAndCare,
  AttributeType.Occasion,
  AttributeType.Gender,
  AttributeType.Brand,
  AttributeType.Model,
  AttributeType.Material,
  AttributeType.Color,
  AttributeType.Size,
  AttributeType.Pattern,
  AttributeType.Weight,
  AttributeType.Length,
  AttributeType.Width,
  AttributeType.Height,
];

const ATTRIBUTE_ORDER_INDEX = new Map(
  ATTRIBUTE_DISPLAY_ORDER.map((type, index) => [type, index]),
);

const extraAttributeLabelKeys: Partial<Record<AttributeType, string>> = {
  [AttributeType.Weight]: 'fields.productAttribute.attributeTypes.Weight',
  [AttributeType.Length]: 'fields.productAttribute.attributeTypes.Length',
  [AttributeType.Width]: 'fields.productAttribute.attributeTypes.Width',
  [AttributeType.Height]: 'fields.productAttribute.attributeTypes.Height',
};

type AttributeVisual = {
  icon: LucideIcon;
  accent: string;
  soft: string;
};

const ATTRIBUTE_VISUALS: Record<AttributeType, AttributeVisual> = {
  [AttributeType.Color]: {
    icon: Palette,
    accent: '#E63946',
    soft: 'bg-[#E63946]/10 text-[#E63946] dark:bg-[#E63946]/20',
  },
  [AttributeType.Size]: {
    icon: Ruler,
    accent: '#2563EB',
    soft: 'bg-primary/10 text-primary',
  },
  [AttributeType.Weight]: {
    icon: Scale,
    accent: '#64748B',
    soft: 'bg-slate-500/10 text-slate-600 dark:text-slate-300',
  },
  [AttributeType.Length]: {
    icon: MoveHorizontal,
    accent: '#0EA5E9',
    soft: 'bg-sky-500/10 text-sky-600 dark:text-sky-300',
  },
  [AttributeType.Width]: {
    icon: ArrowLeftRight,
    accent: '#06B6D4',
    soft: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-300',
  },
  [AttributeType.Height]: {
    icon: MoveVertical,
    accent: '#8B5CF6',
    soft: 'bg-violet-500/10 text-violet-600 dark:text-violet-300',
  },
  [AttributeType.Material]: {
    icon: Layers,
    accent: '#A16207',
    soft: 'bg-amber-700/10 text-amber-800 dark:text-amber-200',
  },
  [AttributeType.Style]: {
    icon: Shapes,
    accent: '#EC4899',
    soft: 'bg-pink-500/10 text-pink-600',
  },
  [AttributeType.Pattern]: {
    icon: Shapes,
    accent: '#DB2777',
    soft: 'bg-pink-500/10 text-pink-600 dark:text-pink-300',
  },
  [AttributeType.Brand]: {
    icon: Award,
    accent: '#F59E0B',
    soft: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  },
  [AttributeType.Model]: {
    icon: Box,
    accent: '#475569',
    soft: 'bg-slate-500/10 text-slate-600 dark:text-slate-300',
  },
  [AttributeType.AgeRange]: {
    icon: Baby,
    accent: '#F97316',
    soft: 'bg-orange-500/10 text-orange-600 dark:text-orange-300',
  },
  [AttributeType.Occasion]: {
    icon: CalendarDays,
    accent: '#7C3AED',
    soft: 'bg-violet-500/10 text-violet-600 dark:text-violet-300',
  },
  [AttributeType.Gender]: {
    icon: Shirt,
    accent: '#10B981',
    soft: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
  },
  [AttributeType.FitAndCare]: {
    icon: ShieldAlert,
    accent: '#DC2626',
    soft: 'bg-red-500/15 text-red-700 dark:text-red-300',
  },
};

function attributeLabelKey(type: AttributeType): string | undefined {
  return attributeTypeLabelKeys[type] ?? extraAttributeLabelKeys[type];
}

function groupProductAttributes(attributes: ProductAttributeDisplayModel[] | undefined) {
  const grouped = new Map<AttributeType, ProductAttributeDisplayModel[]>();

  for (const attribute of attributes ?? []) {
    if (HIDDEN_ATTRIBUTE_TYPES.has(attribute.attributeType)) continue;
    const items = grouped.get(attribute.attributeType) ?? [];
    items.push(attribute);
    grouped.set(attribute.attributeType, items);
  }

  return Array.from(grouped.entries())
    .map(([type, items]) => ({
      type,
      labelKey: attributeLabelKey(type),
      visual: ATTRIBUTE_VISUALS[type] ?? ATTRIBUTE_VISUALS[AttributeType.Model],
      items: [...items].sort((a, b) => {
        const byOrder = (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
        if (byOrder !== 0) return byOrder;
        return (a.displayName ?? '').localeCompare(b.displayName ?? '', undefined, {
          sensitivity: 'base',
        });
      }),
    }))
    .sort((a, b) => {
      const aIndex = ATTRIBUTE_ORDER_INDEX.get(a.type) ?? Number.MAX_SAFE_INTEGER;
      const bIndex = ATTRIBUTE_ORDER_INDEX.get(b.type) ?? Number.MAX_SAFE_INTEGER;
      return aIndex - bIndex;
    });
}

interface ProductAttributesProps {
  attributes: ProductAttributeDisplayModel[] | undefined;
  /** Use a denser single-column layout (e.g. quick view). */
  compact?: boolean;
}

export default function ProductAttributes({
  attributes,
  compact = false,
}: Readonly<ProductAttributesProps>) {
  const t = useTranslations();
  const attributeGroups = useMemo(
    () => groupProductAttributes(attributes),
    [attributes],
  );

  if (attributeGroups.length === 0) return null;

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ecommerce-text-muted">
        {t('homepage.productDetail.specifications')}
      </p>

      <div
        className={
          compact
            ? 'grid grid-cols-1 gap-2'
            : 'grid grid-cols-1 gap-2.5 sm:grid-cols-2'
        }
      >
        {attributeGroups.map((group) => {
          const Icon = group.visual.icon;

          return (
            <div
              key={group.type}
              className="group/attr relative overflow-hidden rounded-2xl border border-ecommerce-border/80 bg-white/80 p-3.5 shadow-[0_1px_0_rgba(15,43,124,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md dark:bg-ecommerce-surface dark:shadow-none"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -end-6 -top-6 h-20 w-20 rounded-full opacity-40 blur-2xl transition-opacity group-hover/attr:opacity-70"
                style={{backgroundColor: group.visual.accent}}
              />

              <div className="relative flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${group.visual.soft}`}
                >
                  <Icon className="h-5 w-5" strokeWidth={2.1} />
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ecommerce-text-muted">
                    {group.labelKey ? t(group.labelKey) : ''}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((attribute) => (
                      <span
                        key={attribute.id}
                        title={attribute.description ?? undefined}
                        className="inline-flex items-center rounded-full border border-ecommerce-border/70 bg-ecommerce-surface-hover/70 px-2.5 py-1 text-xs font-medium text-ecommerce-text-primary dark:bg-ecommerce-surface-hover"
                      >
                        {attribute.displayName}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
