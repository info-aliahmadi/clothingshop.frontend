import type CartItem from '@(home)/_types/Order/CartItem';
import {useCartStore} from '@(home)/_lib/store';

export function resetCart() {
  useCartStore.setState(useCartStore.getInitialState(), true);
}

export function item(id = 1, quantity = 1): CartItem {
  return {
    id, quantity, name: 'Coat', categories: [], manufacturers: [],
    variant: {
      id, productId: 10, sku: 'coat-' + id, sellPrice: 80, oldSellPrice: 100,
      productAttributes: [],
      productInventory: {id, variantId: id, stockQuantity: 5, reservedQuantity: 3},
    },
  };
}
