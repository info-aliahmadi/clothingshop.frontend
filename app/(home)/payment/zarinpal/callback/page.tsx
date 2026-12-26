'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { Loader2 } from 'lucide-react';

import MyOrderService from '@(home)/_services/MyOrderService';
import { useCheckoutPersistStore } from '@(home)/_lib/store';
import { useClearCart } from '@(home)/_hooks/use-cart-queries';
import CONFIG from '@root/config';

function getParamIgnoreCase(
  params: URLSearchParams,
  name: string,
): string | null {
  const target = name.toLowerCase();
  for (const [key, value] of params.entries()) {
    if (key.toLowerCase() === target) return value;
  }
  return null;
}

function readPendingPaymentKind(): string | null {
  try {
    return sessionStorage.getItem(CONFIG.PENDING_PAYMENT_KIND_KEY);
  } catch {
    return null;
  }
}

function clearPendingPaymentKind() {
  try {
    sessionStorage.removeItem(CONFIG.PENDING_PAYMENT_KIND_KEY);
  } catch {
    /* ignore */
  }
}

export default function ZarinpalCallbackPage() {
  const t = useTranslations('homepage.paymentPage');
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const clearCartMutation = useClearCart();
  const clearCheckoutPersist = useCheckoutPersistStore((s) => s.clearCheckoutPersist);
  const confirmingRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      const qs = searchParams.toString();
      router.replace(`/login?callbackUrl=${encodeURIComponent(`/payment/zarinpal/callback${qs ? `?${qs}` : ''}`)}`);
      return;
    }

    if (status !== 'authenticated' || !session?.user?.accessToken) return;
    if (confirmingRef.current) return;
    confirmingRef.current = true;

    const trackingCode = getParamIgnoreCase(searchParams, 'Authority');
    const paymentStatus = getParamIgnoreCase(searchParams, 'Status');
    const pendingKind = readPendingPaymentKind();

    if (!trackingCode || !paymentStatus) {
      clearPendingPaymentKind();
      if (pendingKind === 'giftCard') {
        router.replace('/gift-cards?result=failed');
      } else if (pendingKind === 'creditTopUp') {
        router.replace('/wallet?result=failed');
      } else {
        router.replace('/checkout?paymentResult=failed');
      }
      return;
    }

    const confirm = async () => {
      try {
        const orderService = new MyOrderService(session.user.accessToken);

        if (pendingKind === 'giftCard') {
          const result = await orderService.confirmGiftCardPurchase({
            authority: trackingCode,
            status: paymentStatus,
          });
          clearPendingPaymentKind();

          if (result.succeeded && result.data?.succeeded && result.data.giftCard) {
            const params = new URLSearchParams({
              result: 'success',
              giftCardId: String(result.data.giftCard.id),
              code: result.data.giftCard.code,
              amount: String(result.data.giftCard.initialValue),
            });
            router.replace(`/gift-cards?${params.toString()}`);
            return;
          }

          const failParams = new URLSearchParams({result: 'failed'});
          if (result.message) failParams.set('message', result.message);
          router.replace(`/gift-cards?${failParams.toString()}`);
          return;
        }

        if (pendingKind === 'creditTopUp') {
          const result = await orderService.confirmCreditTopUp({
            authority: trackingCode,
            status: paymentStatus,
          });
          clearPendingPaymentKind();

          if (result.succeeded && result.data?.succeeded) {
            const params = new URLSearchParams({
              result: 'success',
              topUpId: String(result.data.topUpId),
              amount: String(result.data.amount ?? 0),
              balance: String(result.data.availableBalance ?? 0),
            });
            if (result.data.paymentTrackingCode) {
              params.set('tracking', result.data.paymentTrackingCode);
            }
            router.replace(`/wallet?${params.toString()}`);
            return;
          }

          const failParams = new URLSearchParams({result: 'failed'});
          if (result.message) failParams.set('message', result.message);
          router.replace(`/wallet?${failParams.toString()}`);
          return;
        }

        const result = await orderService.confirmOrder({
          authority: trackingCode,
          status: paymentStatus,
        });
        clearPendingPaymentKind();

        if (result.succeeded && result.data) {
          clearCartMutation.mutate();
          clearCheckoutPersist();

          const params = new URLSearchParams({
            paymentResult: 'success',
            tracking: result.data.paymentTrackingCode ?? '',
            orderId: String(result.data.orderId),
          });
          router.replace(`/checkout?${params.toString()}`);
        } else {
          const params = new URLSearchParams({
            paymentResult: 'failed',
          });
          if (result.message) {
            params.set('message', result.message);
          }
          router.replace(`/checkout?${params.toString()}`);
        }
      } catch {
        clearPendingPaymentKind();
        setError(t('paymentFailedDesc'));
        if (pendingKind === 'giftCard') {
          router.replace('/gift-cards?result=failed');
        } else if (pendingKind === 'creditTopUp') {
          router.replace('/wallet?result=failed');
        } else {
          router.replace('/checkout?paymentResult=failed');
        }
      }
    };

    confirm();
  }, [status, session, searchParams, router, clearCartMutation, clearCheckoutPersist, t]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-ecommerce-surface gap-4 px-4">
      <Loader2 size={32} className="text-ecommerce-red animate-spin" />
      <p className="text-sm text-ecommerce-text-muted text-center">
        {error || t('verifyingPayment')}
      </p>
    </div>
  );
}
