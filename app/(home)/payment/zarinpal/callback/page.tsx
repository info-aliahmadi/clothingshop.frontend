'use client';

import {confirmFunding} from '../../funding-callback';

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

        if (pendingKind === 'giftCard' || pendingKind === 'creditTopUp') {
          router.replace(await confirmFunding(orderService, pendingKind, trackingCode, paymentStatus));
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
