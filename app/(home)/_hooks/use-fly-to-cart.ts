'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { triggerFlyToCart } from '../_components/ecommerce/fly-to-cart';
import { useCartStore } from '../_lib/store';
import { toast } from 'sonner';
import CartItem from '../_types/Order/CartItem';
import { useAddToCart } from './use-cart-queries';
import CurrencyViewer from '@root/utils/CurrencyViewer';

export function useFlyToCart() {
  const {currencyType: shopCurrency} = useShopSettings();
  const t = useTranslations('homepage.cart');
  const addToCart = useAddToCart();
  const { addItem: addItemStore } = useCartStore();
  const jwt = useCartStore((s) => s.jwt);

  // The toast receives a cart item without the parent product, so use its variant currency.
  const showAddedToast = useCallback(
    (cartItem: CartItem) => {
      toast.success(t('itemAdded', { name: cartItem.name }), {
        description: `${CurrencyViewer(cartItem.variant.sellPrice, cartItem.variant.currencyType || shopCurrency)}`,
        action: {
          label: t('viewCart'),
          onClick: () => useCartStore.getState().setCartOpen(true),
        },
      });
    },
    [t,shopCurrency],
  );

  const handleAddToCartWithAnimation = useCallback(
    (e: React.MouseEvent, imageUrl: string, cartItem: CartItem) => {
      e.preventDefault();
      e.stopPropagation();

      const target = e.currentTarget as HTMLElement;
      const sourceElement = target.closest('homepage.button') || target;

      const fly = () => triggerFlyToCart(imageUrl, sourceElement as HTMLElement);

      if (jwt) {
        addToCart.mutate(cartItem, {
          onSuccess: () => {
            showAddedToast(cartItem);
            fly();
          },
        });
        return;
      }

      const added = addItemStore(cartItem);
      if (!added) {
        toast.error(t('outOfStockToast'), {
          description: t('outOfStockDesc'),
        });
        return;
      }

      showAddedToast(cartItem);
      fly();
    },
    [jwt, addToCart, addItemStore, showAddedToast, t],
  );

  return { handleAddToCartWithAnimation };
}
