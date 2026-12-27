import type ProductAttributeDisplayModel from '../_types/Product/ProductAttributeDisplayModel';

export function attributeTypes(value: string): string[] {
  const types = value.split(',').map(key => key.trim().toLowerCase()).filter(Boolean);
  return [...new Set(types)];
}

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

export function catalogGroups(
  attributes: ProductAttributeDisplayModel[],
  definitions: readonly {id: number; key: string; filterable: boolean; isEnabled?: boolean; displayOrder?: number}[] = [],
) {
  const visible = definitions.filter(type => type.isEnabled !== false && type.filterable)
    .sort((a,b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)).map(type => type.id);
  return visible.flatMap(type => {
    const items = attributes.filter(item => item.attributeType === type);
    return items.length ? [{type, items, section: 'attribute-' + type}] : [];
  });
}
