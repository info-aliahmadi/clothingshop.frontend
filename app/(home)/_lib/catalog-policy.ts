import AttributeType from '@root/app/types/enums/AttributeType';
import type ProductAttributeDisplayModel from '../_types/Product/ProductAttributeDisplayModel';

// Names are deployment settings. Numeric IDs belong to the API contract.
export function attributeTypes(value: string): AttributeType[] {
  const types = value.split(',').map(name => name.trim()).filter(Boolean).map(name => {
    const type = AttributeType[name as keyof typeof AttributeType];
    if (typeof type !== 'number') throw new Error('Unknown catalog attribute: ' + name);
    return type;
  });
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

export function catalogGroups(attributes: ProductAttributeDisplayModel[]) {
  return filterTypes.flatMap(type => {
    const items = attributes.filter(item => item.attributeType === type);
    return items.length ? [{type, items, section: 'attribute-' + type}] : [];
  });
}
