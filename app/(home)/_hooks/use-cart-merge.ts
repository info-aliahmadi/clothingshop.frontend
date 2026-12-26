'use client';

import {useCallback} from 'react';
import {useCartStore} from '../_lib/store';
import {useQueryClient} from '@tanstack/react-query';
import MyOrderService from '../_services/MyOrderService';
import CartItem from '../_types/Order/CartItem';

/**
 * On login:
 * - If the guest had local cart items → those become the account cart
 *   (clear server cart, then upload local items).
 * - If the guest cart was empty → keep the account cart from the server.
 */
export function useCartMerge() {
  const queryClient = useQueryClient();

  const mergeLocalCartWithServer = useCallback(
    async (jwt: string) => {
      try {
        const service = new MyOrderService(jwt);
        const localItems = useCartStore.getState().items;

        if (localItems.length > 0) {
          const clearResult = await service.clearCart();
          if (!clearResult.succeeded) {
            console.error('Failed to clear server cart before replace:', clearResult.message);
            return;
          }

          for (const item of localItems) {
            try {
              await service.addToCart({
                variantId: item.variant.id,
                quantity: item.quantity,
              });
            } catch {
              console.error('Failed to add local item to server cart:', item.variant.id);
            }
          }

          // Local anonymous cart is already the source of truth.
          useCartStore.setState({items: localItems});
        } else {
          const result = await service.getMyCartItems();
          if (!result.succeeded) {
            console.error('Failed to fetch server cart:', result.message);
            return;
          }

          useCartStore.setState({items: result.data || []});
        }

        queryClient.invalidateQueries({queryKey: ['serverCart']});
      } catch (error) {
        console.error('Failed to merge carts:', error);
      }
    },
    [queryClient],
  );

  return {mergeLocalCartWithServer};
}
