'use client';

import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import {getSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';
import MyOrderService from '../_services/MyOrderService';
import {useCartStore, useWishlistStore} from '../_lib/store';
import {toast} from 'sonner';
import UpdateQuantityRequest from '../_types/Order/UpdateQuantityRequest';
import RemoveFromCartRequest from '../_types/Order/RemoveFromCartRequest';
import CartItem from '../_types/Order/CartItem';
import {getAvailableStock} from '../_types/Product/InventoryDisplayModel';
import {useAuthJwt} from './use-auth-jwt';
import ResultStatusEnum from '@root/app/types/enums/ResultStatusEnum';

export const CART_STOCK_ERROR = {
  INSUFFICIENT: 'INSUFFICIENT_STOCK',
  OUT: 'OUT_OF_STOCK',
} as const;

async function resolveJwt(hookJwt: string | undefined): Promise<string | undefined> {
  const session = await getSession();
  return (
    (session?.user?.accessToken as string | undefined) ||
    (session?.accessToken as string | undefined) ||
    hookJwt ||
    useCartStore.getState().jwt ||
    useWishlistStore.getState().jwt
  );
}

export function useServerCart(jwt: string | undefined) {
  return useQuery<CartItem[]>({
    queryKey: ['serverCart', jwt],
    queryFn: () => {
      if (!jwt) throw new Error('No JWT');
      const service = new MyOrderService(jwt);
      return service.getMyCartItems().then((res) => {
        if (!res.succeeded) throw new Error(res.message || 'Failed to fetch cart');
        return res.data || [];
      });
    },
    enabled: !!jwt,
    staleTime: 30 * 1000,
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  const jwt = useAuthJwt();
  const t = useTranslations('homepage.cart');

  return useMutation<
    CartItem,
    Error,
    Omit<CartItem, 'quantity'>,
    {previousItems: CartItem[]}
  >({
    mutationFn: async (item) => {
      const token = await resolveJwt(jwt);
      if (!token) {
        return {} as CartItem;
      }
      const service = new MyOrderService(token);
      const res = await service.addToCart({variantId: item.variant.id, quantity: 1});
      if (!res.succeeded) throw new Error(res.message || t('addFailed'));
      return res.data as CartItem;
    },
    onMutate: (item) => {
      queryClient.cancelQueries({queryKey: ['serverCart']});

      const previousItems = useCartStore.getState().items;
      const existingItem = previousItems.find((i) => i.variant.id === item.variant.id);
      if (existingItem) {
        const availableStock = getAvailableStock(existingItem.variant.productInventory);
        if (existingItem.quantity + 1 > availableStock) {
          toast.error(t('insufficientStock'), {
            description: t('insufficientStockDesc', {count: availableStock}),
          });
          throw new Error(CART_STOCK_ERROR.INSUFFICIENT);
        }
      } else {
        const availableStock = getAvailableStock(item.variant.productInventory);
        if (availableStock <= 0) {
          toast.error(t('outOfStockToast'), {
            description: t('outOfStockDesc'),
          });
          throw new Error(CART_STOCK_ERROR.OUT);
        }
      }
      if (existingItem) {
        useCartStore.setState({
          items: previousItems.map((i) =>
            i.variant.id === item.variant.id ? {...i, quantity: i.quantity + 1} : i,
          ),
        });
      } else {
        useCartStore.setState({
          items: [...previousItems, {...item, quantity: 1}],
        });
      }
      return {previousItems};
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['serverCart']});
    },
    onError: (error, _variables, context) => {
      if (context?.previousItems) {
        useCartStore.setState({items: context.previousItems});
      }
      const isStockError =
        error.message === CART_STOCK_ERROR.INSUFFICIENT || error.message === CART_STOCK_ERROR.OUT;
      if (jwt && !isStockError) {
        toast.error(t('addFailed'), {description: error.message});
      }
    },
  });
}

export function useUpdateCartQuantity() {
  const queryClient = useQueryClient();
  const jwt = useAuthJwt();
  const t = useTranslations('homepage.cart');

  return useMutation<
    CartItem,
    Error,
    UpdateQuantityRequest,
    {previousItems: CartItem[]}
  >({
    mutationFn: async (request) => {
      const token = await resolveJwt(jwt);
      if (!token) {
        return {} as CartItem;
      }
      const service = new MyOrderService(token);
      const res = await service.updateCartItemQuantity(request);
      if (!res.succeeded) throw new Error(res.message || t('updateQuantityFailed'));
      return res.data as CartItem;
    },
    onMutate: (request) => {
      queryClient.cancelQueries({queryKey: ['serverCart']});

      const previousItems = useCartStore.getState().items;
      const cartItem = previousItems.find((i) => i.variant.id === request.variantId);
      if (cartItem) {
        const availableStock = getAvailableStock(cartItem.variant.productInventory);
        if (request.quantity > availableStock) {
          toast.error(t('insufficientStock'), {
            description: t('insufficientStockDesc', {count: availableStock}),
          });
          throw new Error(CART_STOCK_ERROR.INSUFFICIENT);
        }
      }
      if (request.quantity <= 0) {
        useCartStore.setState({
          items: previousItems.filter((i) => i.variant.id !== request.variantId),
        });
      } else {
        useCartStore.setState({
          items: previousItems.map((i) =>
            i.variant.id === request.variantId ? {...i, quantity: request.quantity} : i,
          ),
        });
      }
      return {previousItems};
    },
    onSuccess: (_data, request) => {
      queryClient.invalidateQueries({queryKey: ['serverCart']});
      if (request.quantity <= 0) {
        toast.success(t('removed'));
      }
    },
    onError: (error, _variables, context) => {
      if (context?.previousItems) {
        useCartStore.setState({items: context.previousItems});
      }
      if (jwt && error.message !== CART_STOCK_ERROR.INSUFFICIENT) {
        toast.error(t('updateQuantityFailed'), {description: error.message});
      }
    },
  });
}

export function useRemoveFromCart() {
  const queryClient = useQueryClient();
  const jwt = useAuthJwt();
  const t = useTranslations('homepage.cart');

  return useMutation<void, Error, RemoveFromCartRequest, {previousItems: CartItem[]}>({
    mutationFn: async (request) => {
      const token = await resolveJwt(jwt);
      if (!token) {
        return;
      }
      const service = new MyOrderService(token);
      const res = await service.removeFromCart(request);
      // Already gone on the server is a successful remove for the UI.
      if (!res.succeeded && res.status !== ResultStatusEnum.NotFound) {
        throw new Error(res.message || t('removeFailed'));
      }
      return res.data;
    },
    onMutate: (request) => {
      queryClient.cancelQueries({queryKey: ['serverCart']});
      const previousItems = useCartStore.getState().items;
      useCartStore.setState({
        items: previousItems.filter((i) => i.variant.id !== request.variantId),
      });
      return {previousItems};
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['serverCart']});
      toast.success(t('removed'));
    },
    onError: (error, _variables, context) => {
      if (context?.previousItems) {
        useCartStore.setState({items: context.previousItems});
      }
      if (jwt) {
        toast.error(t('removeFailed'), {description: error.message});
      }
    },
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();
  const jwt = useAuthJwt();
  const t = useTranslations('homepage.cart');

  return useMutation<void, Error, void, {previousItems: CartItem[]}>({
    mutationFn: async () => {
      const token = await resolveJwt(jwt);
      if (!token) {
        return;
      }
      const service = new MyOrderService(token);
      const res = await service.clearCart();
      if (!res.succeeded) throw new Error(res.message || t('clearFailed'));
      return res.data;
    },
    onMutate: () => {
      queryClient.cancelQueries({queryKey: ['serverCart']});
      const previousItems = useCartStore.getState().items;
      useCartStore.setState({items: []});
      return {previousItems};
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['serverCart']});
      toast.success(t('cleared'));
    },
    onError: (error, _variables, context) => {
      if (context?.previousItems) {
        useCartStore.setState({items: context.previousItems});
      }
      if (jwt) {
        toast.error(t('clearFailed'), {description: error.message});
      }
    },
  });
}
