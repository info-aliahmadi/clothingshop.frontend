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
import AttributeType from '@root/app/types/enums/AttributeType';
import type ProductAttributeDisplayModel from '../_types/Product/ProductAttributeDisplayModel';

const ATTRIBUTE_ICONS: Partial<Record<AttributeType, ComponentType<LucideProps>>> = {
  [AttributeType.Color]: Palette,
  [AttributeType.Size]: Ruler,
  [AttributeType.Weight]: Scale,
  [AttributeType.Length]: MoveHorizontal,
  [AttributeType.Width]: ArrowLeftRight,
  [AttributeType.Height]: MoveVertical,
  [AttributeType.Material]: Layers,
  [AttributeType.Style]: Shapes,
  [AttributeType.Pattern]: Shapes,
  [AttributeType.Brand]: Award,
  [AttributeType.Model]: Box,
  [AttributeType.AgeRange]: Baby,
  [AttributeType.Occasion]: CalendarDays,
  [AttributeType.Gender]: Shirt,
  [AttributeType.FitAndCare]: ShieldAlert,
};

export function getAttributeIcon(
  type: AttributeType | undefined,
): ComponentType<LucideProps> {
  if (type === undefined) return Tag;
  return ATTRIBUTE_ICONS[type] ?? Tag;
}



const PRIORITY_INDEX = new Map(
  cardPriority.map((type, index) => [type, index]),
);

/** Compact attribute chips for product cards/lists. */
export function getListingAttributes(
  attributes: ProductAttributeDisplayModel[] | undefined,
  limit = 3,
): ProductAttributeDisplayModel[] {
  return [...(attributes ?? [])]
    .filter((attribute) => !hiddenCardTypes.has(attribute.attributeType))
    .sort((a, b) => {
      const aRank =
        PRIORITY_INDEX.get(a.attributeType) ?? Number.MAX_SAFE_INTEGER;
      const bRank =
        PRIORITY_INDEX.get(b.attributeType) ?? Number.MAX_SAFE_INTEGER;
      if (aRank !== bRank) return aRank - bRank;
      return (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
    })
    .slice(0, limit);
}
