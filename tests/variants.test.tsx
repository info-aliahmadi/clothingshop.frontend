import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {expect, it, vi} from 'vitest';
import VariantSelector from '@(home)/products/[slug]/_components/VariantSelector';
import type Variant from '@(home)/_types/Product/ProductVariantDisplayModel';
import {catalogGroups} from '@(home)/_lib/catalog-policy';

vi.mock('next-intl', () => ({useTranslations: () => (key: string) => key}));
vi.mock('@root/app/(home)/_components/ecommerce/size-guide-modal', () => ({SizeGuideModal: () => null}));
vi.mock('@root/app/types/useAttributeTypes', () => ({
  useAttributeTypes: () => ({
    label: (id: number) => id === 1000 ? 'Storage' : 'Finish',
    keyFor: String,
    byId: new Map([
      [1000, {displayOrder: 1, displayType: 1, isEnabled: true, isVariant: true}],
      [1001, {displayOrder: 2, displayType: 4, isEnabled: true, isVariant: true}],
    ]),
  }),
}));

function sku(id: number, storage: string, finish: string, reservedQuantity = 0) {
  return {id, sellPrice: id, productInventory: {stockQuantity: 1, reservedQuantity}, productAttributes: [
    {id: id + 10, attributeType: 1001, key: finish, displayName: finish, imagePreview: {fullPath: '/finish.jpg'}},
    {id, attributeType: 1000, key: storage, displayName: storage},
  ]} as Variant;
}

it('switches to a real compatible SKU and excludes reserved stock', async () => {
  const change = vi.fn();
  const variants = [sku(1, '128', 'Matte'), sku(2, '256', 'Gloss'), sku(3, '512', 'Silver', 1)];
  render(<VariantSelector variants={variants} onVariantChange={change} />);
  expect(screen.getByRole('option', {name: '512'})).toBeDisabled();
  expect(screen.getByRole('button', {name: 'Gloss'})).toBeDisabled();
  await userEvent.selectOptions(screen.getByRole('combobox', {name: 'Storage'}), '2');
  expect(change.mock.calls[0][0].get(1001).key).toBe('Gloss');
  expect(screen.getByRole('button', {name: 'Gloss'}).querySelector('img')).toHaveAttribute('src', '/finish.jpg');
});

it('hides disabled and non-filterable groups', () => {
  expect(catalogGroups(sku(1, '128', 'Matte').productAttributes!, [
    {id: 1000, key: 'size', isEnabled: false, filterable: true},
    {id: 1001, key: 'color', isEnabled: true, filterable: false},
  ])).toEqual([]);
});
