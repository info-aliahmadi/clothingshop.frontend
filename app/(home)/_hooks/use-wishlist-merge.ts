'use client';

import {useCallback} from 'react';
import {useWishlistStore} from '../_lib/store';
import {useQueryClient} from '@tanstack/react-query';
import MyOrderService from '../_services/MyOrderService';
import WishlistItem from '../_types/Order/WishlistItem';

/**
 * On login:
 * - If the guest had local wishlist items → those become the account wishlist
 *   (clear server wishlist, then upload local items).
 * - If the guest wishlist was empty → keep the account wishlist from the server.
 */
export function useWishlistMerge() {
  const queryClient = useQueryClient();

  const mergeLocalWishlistWithServer = useCallback(
    async (jwt: string) => {
      try {
        const service = new MyOrderService(jwt);
        const localItems = useWishlistStore.getState().items;

        if (localItems.length > 0) {
          const clearResult = await service.clearWishlist();
          if (!clearResult.succeeded) {
            console.error(
              'Failed to clear server wishlist before replace:',
              clearResult.message,
            );
            return;
          }

          const uploaded: WishlistItem[] = [];
          for (const item of localItems) {
            try {
              await service.addToWishlist({variantId: item.variant.id});
              uploaded.push(item);
            } catch {
              console.error(
                'Failed to add local item to server wishlist:',
                item.variant.id,
              );
            }
          }

          useWishlistStore.setState({items: uploaded.length > 0 ? uploaded : localItems});
        } else {
          const result = await service.getMyWishlistItems();
          if (!result.succeeded) {
            console.error('Failed to fetch server wishlist:', result.message);
            return;
          }

          const serverItems = (result.data || []).map((item) => ({
            id: item.id,
            name: item.name,
            variant: item.variant,
            image: item.image,
            categories: item.categories,
            manufacturers: item.manufacturers,
          })) as WishlistItem[];

          useWishlistStore.setState({items: serverItems});
        }

        queryClient.invalidateQueries({queryKey: ['serverWishlist']});
      } catch (error) {
        console.error('Failed to merge wishlists:', error);
      }
    },
    [queryClient],
  );

  return {mergeLocalWishlistWithServer};
}
