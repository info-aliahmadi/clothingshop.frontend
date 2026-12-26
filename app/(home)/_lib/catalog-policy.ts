import type ProductAttributeDisplayModel from '../_types/Product/ProductAttributeDisplayModel';

export function attributeTypes(value: string): string[] {
  const types = value.split(',').map(key => key.trim().toLowerCase()).filter(Boolean);
  return [...new Set(types)];
}

const filterTypes = attributeTypes(
  process.env.NEXT_PUBLIC_CATALOG_FILTERS ?? 'AgeRange,Size,Color,Occasion,Gender',
);
export const cardPriority = attributeTypes(
  process.env.NEXT_PUBLIC_CARD_PRIORITY ?? 'AgeRange,FitAndCare,Occasion,Gender,Brand,Material,Color,Size',
);
export const hiddenCardTypes = new Set(
  attributeTypes(process.env.NEXT_PUBLIC_CARD_HIDDEN ?? 'Style'),
);

export const detailPriority = attributeTypes(
  process.env.NEXT_PUBLIC_DETAIL_PRIORITY ??
    'AgeRange,FitAndCare,Occasion,Gender,Brand,Model,Material,Color,Size,Pattern,Weight,Length,Width,Height',
);
export const hiddenDetailTypes = new Set(
  attributeTypes(process.env.NEXT_PUBLIC_DETAIL_HIDDEN ?? 'Style'),
);
export const variantTypes = attributeTypes(
  process.env.NEXT_PUBLIC_VARIANT_TYPES ??
    'Color,Size,Weight,Length,Width,Height,Material,Pattern,Brand,Model,AgeRange,Occasion,Gender',
);

export function catalogGroups(
  attributes: ProductAttributeDisplayModel[],
  definitions: readonly {id: number; key: string; filterable: boolean}[] = [],
) {
  const byKey = new Map(definitions.map(type => [type.key, type.id]));
  const configured = filterTypes.map(key => byKey.get(key)).filter(id => id !== undefined);
  const visible = [...new Set([...configured, ...definitions.filter(type => type.filterable).map(type => type.id)])];
  return visible.flatMap(type => {
    const items = attributes.filter(item => item.attributeType === type);
    return items.length ? [{type, items, section: 'attribute-' + type}] : [];
  });
}
