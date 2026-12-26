import {cardPriority, hiddenCardTypes} from './catalog-policy';
import type {ComponentType} from 'react';
import type {LucideProps} from 'lucide-react';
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
  Tag,
} from 'lucide-react';
import type ProductAttributeDisplayModel from '../_types/Product/ProductAttributeDisplayModel';

const ATTRIBUTE_ICONS: Partial<Record<string, ComponentType<LucideProps>>> = {
  color: Palette,
  size: Ruler,
  weight: Scale,
  length: MoveHorizontal,
  width: ArrowLeftRight,
  height: MoveVertical,
  material: Layers,
  style: Shapes,
  pattern: Shapes,
  brand: Award,
  model: Box,
  agerange: Baby,
  occasion: CalendarDays,
  gender: Shirt,
  fitandcare: ShieldAlert,
};

export function getAttributeIcon(
  type: string,
): ComponentType<LucideProps> {

  return Object.hasOwn(ATTRIBUTE_ICONS, type) ? ATTRIBUTE_ICONS[type]! : Tag;
}

const PRIORITY_INDEX = new Map(
  cardPriority.map((type, index) => [type, index]),
);

/** Compact attribute chips for product cards/lists. */
export function getListingAttributes(
  attributes: ProductAttributeDisplayModel[] | undefined,
  keyFor: (id: number) => string,
  limit = 3,
): ProductAttributeDisplayModel[] {
  return [...(attributes ?? [])]
    .filter((attribute) => !hiddenCardTypes.has(keyFor(attribute.attributeType)))
    .sort((a, b) => {
      const aRank =
        PRIORITY_INDEX.get(keyFor(a.attributeType)) ?? Number.MAX_SAFE_INTEGER;
      const bRank =
        PRIORITY_INDEX.get(keyFor(b.attributeType)) ?? Number.MAX_SAFE_INTEGER;
      if (aRank !== bRank) return aRank - bRank;
      return (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
    })
    .slice(0, limit);
}
