'use client';

import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import {getSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';
import MyOrderService from '../_services/MyOrderService';
import {useCartStore, useWishlistStore} from '../_lib/store';
import {toast} from 'sonner';
import RemoveFromWishlistRequest from '../_types/Order/RemoveFromWishlistRequest';
import WishlistItem from '../_types/Order/WishlistItem';
import {useAuthJwt} from './use-auth-jwt';
import ResultStatusEnum from '@root/app/types/enums/ResultStatusEnum';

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

export function useServerWishlist(jwt: string | undefined) {
  return useQuery<WishlistItem[]>({
    queryKey: ['serverWishlist', jwt],
    queryFn: () => {
      if (!jwt) throw new Error('No JWT');
      const service = new MyOrderService(jwt);
      return service.getMyWishlistItems().then((res) => {
        if (!res.succeeded) throw new Error(res.message || 'Failed to fetch wishlist');
        return (res.data || []).map((item: any) => ({
          id: item.id,
          name: item.name,
          variant: item.variant,
          image: item.image,
          categories: item.categories,
          manufacturers: item.manufacturers,
        })) as WishlistItem[];
      });
    },
    enabled: !!jwt,
    staleTime: 30 * 1000,
  });
}

export function useAddToWishlist() {
  const queryClient = useQueryClient();
  const jwt = useAuthJwt();
  const t = useTranslations('homepage.wishlist');

  return useMutation<
    WishlistItem,
    Error,
    WishlistItem,
    {previousItems: WishlistItem[]}
  >({
    mutationFn: async (item) => {
      const token = await resolveJwt(jwt);
      if (!token) {
        return {} as WishlistItem;
      }
      const service = new MyOrderService(token);
      const res = await service.addToWishlist({variantId: item.variant.id});
      if (!res.succeeded) throw new Error(res.message || t('addFailed'));
      return res.data as WishlistItem;
    },
    onMutate: (item) => {
      queryClient.cancelQueries({queryKey: ['serverWishlist']});
      const previousItems = useWishlistStore.getState().items;
      const existingItem = previousItems.find((i) => i.variant.id === item.variant.id);
      if (!existingItem) {
        useWishlistStore.setState({
          items: [...previousItems, {...item, id: Date.now()} as WishlistItem],
        });
      }
      return {previousItems};
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['serverWishlist']});
    },
    onError: (error, _variables, context) => {
      if (context?.previousItems) {
        useWishlistStore.setState({items: context.previousItems});
      }
      if (jwt) {
        toast.error(t('addFailed'), {description: error.message});
      }
    },
  });
}

export function useRemoveFromWishlist() {
  const queryClient = useQueryClient();
  const jwt = useAuthJwt();
  const t = useTranslations('homepage.wishlist');

  return useMutation<
    void,
    Error,
    RemoveFromWishlistRequest,
    {previousItems: WishlistItem[]}
  >({
    mutationFn: async (request) => {
      const token = await resolveJwt(jwt);
      if (!token) {
        return;
      }
      const service = new MyOrderService(token);
      const res = await service.removeFromWishlist(request);
      if (!res.succeeded && res.status !== ResultStatusEnum.NotFound) {
        throw new Error(res.message || t('removeFailed'));
      }
      return res.data;
    },
    onMutate: (request) => {
      queryClient.cancelQueries({queryKey: ['serverWishlist']});
      const previousItems = useWishlistStore.getState().items;
      useWishlistStore.setState({
        items: previousItems.filter((i) => i.variant.id !== request.variantId),
      });
      return {previousItems};
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['serverWishlist']});
      toast.success(t('removed'));
    },
    onError: (error, _variables, context) => {
      if (context?.previousItems) {
        useWishlistStore.setState({items: context.previousItems});
      }
      if (jwt) {
        toast.error(t('removeFailed'), {description: error.message});
      }
    },
  });
}

export function useClearWishlist() {
  const queryClient = useQueryClient();
  const jwt = useAuthJwt();
  const t = useTranslations('homepage.wishlist');

  return useMutation<void, Error, void, {previousItems: WishlistItem[]}>({
    mutationFn: async () => {
      const token = await resolveJwt(jwt);
      if (!token) {
        return;
      }
      const service = new MyOrderService(token);
      const res = await service.clearWishlist();
      if (!res.succeeded) throw new Error(res.message || t('clearFailed'));
      return res.data;
    },
    onMutate: () => {
      queryClient.cancelQueries({queryKey: ['serverWishlist']});
      const previousItems = useWishlistStore.getState().items;
      useWishlistStore.setState({items: []});
      return {previousItems};
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['serverWishlist']});
    },
    onError: (error, _variables, context) => {
      if (context?.previousItems) {
        useWishlistStore.setState({items: context.previousItems});
      }
      if (jwt) {
        toast.error(t('clearFailed'), {description: error.message});
      }
    },
  });
}
