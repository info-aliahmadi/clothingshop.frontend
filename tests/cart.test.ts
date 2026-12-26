import {beforeEach, expect, it} from 'vitest';
import {useCartStore} from '@(home)/_lib/store';
import {canAddToCart, getAvailableStock} from '@(home)/_types/Product/InventoryDisplayModel';
import {item, resetCart} from './cart';

const cart = useCartStore.getState;
beforeEach(resetCart);

it('treats missing or over-reserved inventory as unavailable', () => {
  expect(getAvailableStock(null)).toBe(0);
  expect(getAvailableStock({...item().variant.productInventory, reservedQuantity: 6})).toBe(0);
  expect(canAddToCart(undefined, 0)).toBe(false);
});

it('includes the existing cart quantity in the available stock limit', () => {
  const inventory = item().variant.productInventory;
  expect(canAddToCart(inventory, 0, 2)).toBe(true);
  expect(canAddToCart(inventory, 1, 2)).toBe(false);
});

it('merges the same variant and refuses a third unit when two are available', () => {
  expect(cart().addItem(item())).toBe(true);
  expect(cart().addItem(item())).toBe(true);
  expect(cart().addItem(item())).toBe(false);
  expect(cart().items).toEqual([item(1, 2)]);
});

it('calculates totals and removes only the selected variant at zero', () => {
  const regular = item(2);
  regular.variant.oldSellPrice = 0;
  cart().setItems([item(1, 2), regular]);
  expect(cart().totalItems()).toBe(3);
  expect(cart().totalPrice()).toBe(240);
  expect(cart().totalSavings()).toBe(40);
  cart().updateQuantity(1, 0);
  expect(cart().items).toEqual([regular]);
  expect(cart().totalPrice()).toBe(80);
});

it('persists cart items without saving the token or drawer state', () => {
  cart().setJwt('test-token');
  cart().setCartOpen(true);
  cart().addItem(item());
  expect(JSON.parse(localStorage.getItem('ecommerce-cart')!).state).toEqual({items: [item()]});
});
