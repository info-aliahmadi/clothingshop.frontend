'use client';

import { Suspense } from 'react';
import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  ChevronRight, ArrowLeft, Loader2,
  ChevronLeft,
  ArrowRight,
} from 'lucide-react';

import { Footer } from '../_components/ecommerce/footer';
import { BackToTop } from '../_components/ecommerce/back-to-top';
import { MobileBottomNav } from '../_components/ecommerce/mobile-bottom-nav';
import { useCartStore, useCheckoutPersistStore } from '../_lib/store';
import { useClearCart, useUpdateCartQuantity, useRemoveFromCart } from '../_hooks/use-cart-queries';
import { Card, CardContent } from '../_components/ui/card';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../_components/ui/accordion';
import ProfileService from '../_services/ProfileService';
import AccountService from '@root/app/dashboard/(auth)/_service/AccountService';
import AddressModel from '@root/app/dashboard/(ecommerce)/_types/Common/AddressModel';
import { Header } from '../_components/ecommerce/header';
import ResultStatusEnum from '@root/app/types/enums/ResultStatusEnum';
import Result from '@root/app/types/Result';

import {
  CheckoutStep,
  ShippingForm,
  PaymentForm,
  OrderSummary,
  StepProgress,
  ShippingStep,
  PaymentStep,
  ReviewStep,
  ConfirmationStep,
  EmptyCart,
  PaymentResultStatus,
} from './_components';
import {collectShippingNow, shippingFee} from './shipping';
import MyOrderService from '../_services/MyOrderService';
import CreateOrderRequest, { CreateOrderItemRequest } from '../_types/Order/CreateOrderRequest';
import PaymentMethod from '@root/app/types/enums/PaymentMethod';
import { Locale } from '@root/locales/Language';
import { resolveLocale } from '@root/utils/resolver';
import DiscountDisplayModel from '../_types/Order/DiscountDisplayModel';
import {GatewayContext, useCheckoutGateway} from './gateway';
import CONFIG from '@root/config';

/* ──────────────────────────────────────────────────────────────── */

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-ecommerce-surface gap-4">
          <Loader2 size={32} className="text-ecommerce-red animate-spin" />
        </div>
      }>
      <CheckoutPageInner />
    </Suspense>
  );
}

/* ──────────────────────────────────────────────────────────────── */

function CheckoutPageInner() {
  const t = useTranslations('homepage.paymentPage');
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const orderService = new MyOrderService(session?.user.accessToken ?? "");

  // best way to get the current language is to use next-intl's useLocale hook
  const locale = useLocale() as Locale;
  const isRTL = resolveLocale(locale).direction === 'rtl';
  // Redirect to login if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login?callbackUrl=/checkout');
    }
  }, [status, router]);

  const { items, totalPrice, totalSavings, totalItems } = useCartStore();
  const clearCartMutation = useClearCart();
  const updateQuantityMutation = useUpdateCartQuantity();
  const removeFromCartMutation = useRemoveFromCart();
  const checkoutPersist = useCheckoutPersistStore();

  // Promo code
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(checkoutPersist.appliedDiscount?.couponCode ?? null);
  const [promoError, setPromoError] = useState('');
  const [showPromoInput, setShowPromoInput] = useState(false);
  const [discountModel, setDiscountModel] = useState<DiscountDisplayModel | null>(checkoutPersist.appliedDiscount);

  // Order confirmation / payment result (from bank callback)
  const [orderNumber, setOrderNumber] = useState('');
  const [confirmedOrderId, setConfirmedOrderId] = useState<number | null>(null);
  const [paymentResult, setPaymentResult] = useState<PaymentResultStatus | null>(null);
  const [paymentFailureMessage, setPaymentFailureMessage] = useState<string | null>(null);
  const paymentResultHandledRef = useRef(false);

  // Saved addresses
  const [savedAddresses, setSavedAddresses] = useState<AddressModel[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    checkoutPersist.selectedAddressId ?? 'new'
  );
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [addressesReady, setAddressesReady] = useState(false);

  const selectAddressId = useCallback((id: string) => {
    setSelectedAddressId(id);
    checkoutPersist.setCheckoutPersist({ selectedAddressId: id });
  }, [checkoutPersist.setCheckoutPersist]);

  const getNextAddressTitle = useCallback(() => {
    const existingTitles = savedAddresses.map((a) => a.title?.toLowerCase() || '');
    let counter = 1;
    let title: string;
    do {
      title = t('addressTitle', { number: counter });
      counter++;
    } while (existingTitles.includes(title.toLowerCase()));
    return title;
  }, [savedAddresses, t]);

  // Step management
  const paymentResultParam = searchParams.get('paymentResult');
  const hasPendingPaymentResult =
    paymentResultParam === 'success' || paymentResultParam === 'failed';
  const [currentStep, setCurrentStep] = useState<CheckoutStep>(
    hasPendingPaymentResult ? 4 : 1,
  );
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPlacing, setIsPlacing] = useState(false);
  const [placeOrderError, setPlaceOrderError] = useState<string | null>(null);

  const [storeCreditBalance, setStoreCreditBalance] = useState(0);
  const [applyStoreCredit, setApplyStoreCredit] = useState(false);
  /** null = apply full balance; number = custom amount to spend */
  const [storeCreditInput, setStoreCreditInput] = useState<number | null>(null);

  // Stock validation for review step
  interface StockIssue {
    productId: number;
    variantId: number;
    availableStock: number;
    cartQuantity: number;
  }
  const [stockIssues, setStockIssues] = useState<StockIssue[]>([]);

  const handleRemoveItem = useCallback((variantId: number) => {
    removeFromCartMutation.mutate({ variantId });
  }, [removeFromCartMutation]);

  const handleUpdateQuantity = useCallback((variantId: number, quantity: number) => {
    updateQuantityMutation.mutate({ variantId, quantity });
  }, [updateQuantityMutation]);

  useEffect(() => {
    if (currentStep !== 3) {
      setStockIssues([]);
      return;
    }

    const validateStock = async () => {

      const productVariantIds = items.map(i => i.variant.id);

      if (productVariantIds.length === 0) {
        setStockIssues([]);
        return;
      }

      try {
        const result = await orderService.GetProductStockByIds(productVariantIds);
        if (result.succeeded && result.data) {
          const stockMap = result.data ?? [];
          const issues = items
            .filter(item => {
              const available = stockMap.find(s => s.productVariableId === item.variant.id);
              return item.quantity > (available?.stockQuantity ?? 0);
            })
            .map(item => ({
              productId: item.id,
              variantId: item.variant.id,
              availableStock: stockMap.find(s => s.productVariableId === item.variant.id)?.stockQuantity ?? 0,
              cartQuantity: item.quantity,
            }));
          setStockIssues(issues);
        } else {
          setStockIssues([]);
        }
      } catch {
        setStockIssues([]);
      }
    };

    validateStock();
  }, [currentStep, items]);

  // Shipping form
  const [shipping, setShipping] = useState<ShippingForm>({
    fullName: '', email: '', phone: '',
    note: checkoutPersist.shippingNote || '',
    address: {
      id: 0,
      userId: 0,
      title: '',
      countryId: 0,
      countryName: '',
      stateProvinceId: 0,
      stateProvinceName: '',
      city: '',
      address1: '',
      zipPostalCode: '',
      phoneNumber: '',
      isDefault: false,
    },
  });

  // Payment form
  const {gateway, loading: gatewayLoading} = useCheckoutGateway(session?.user?.accessToken);
  // Ignore any previous provider saved in the cart. The null-method guard below blocks submission.
  const payment = useMemo<PaymentForm>(() => ({
    method: gateway.method,
    provider: gateway.provider,
  }), [gateway.method, gateway.provider]);

  // Address form state
  const [addrForm, setAddrForm] = useState<AddressModel>({
    id: 0,
    userId: 0,
    title: '',
    countryId: 0,
    countryName: '',
    stateProvinceId: 0,
    stateProvinceName: '',
    city: '',
    address1: '',
    zipPostalCode: '',
    phoneNumber: '',
    isDefault: false,
  });

  // Hydrate step from persist store (once)
  const stepHydratedRef = useRef(false);
  useEffect(() => {
    if (stepHydratedRef.current) return;
    stepHydratedRef.current = true;
    if (hasPendingPaymentResult) return;
    const persisted = checkoutPersist.currentStep;
    if (persisted && persisted >= 1 && persisted <= 3) {
      setCurrentStep(persisted);
    }
  }, [checkoutPersist.currentStep, hasPendingPaymentResult]);

  // Handle the result after the gateway return page confirms the order.
  useEffect(() => {
    if (paymentResultHandledRef.current) return;

    const result = searchParams.get('paymentResult');
    if (result !== 'success' && result !== 'failed') return;

    paymentResultHandledRef.current = true;
    setPaymentResult(result);
    setCurrentStep(4);
    setDirection(1);

    if (result === 'success') {
      const tracking = searchParams.get('tracking') || '';
      const orderIdParam = Number(searchParams.get('orderId') || 0);
      setOrderNumber(tracking || (orderIdParam > 0 ? `ORD-${orderIdParam}` : ''));
      if (orderIdParam > 0) {
        setConfirmedOrderId(orderIdParam);
      }
      toast.success(t('orderPlaced'));
    } else {
      setPaymentFailureMessage(searchParams.get('message'));
    }

    // Clean query string so refresh does not re-trigger toasts
    router.replace('/checkout', { scroll: false });
  }, [searchParams, router, t]);

  // Pre-fill form with user data (only on initial auth)
  const sessionPrefilledRef = useRef(false);
  useEffect(() => {
    if (sessionPrefilledRef.current) return;
    if (status !== 'authenticated' || !session?.user?.accessToken) return;

    sessionPrefilledRef.current = true;
    const accountService = new AccountService(session.user.accessToken);
    accountService.getCurrentUser().then((user) => {
      setShipping((prev) => ({
        ...prev,
        fullName: user.name || '',
        email: user.email || '',
        phone: user.phoneNumber || '',
      }));
      // Addresses may already be loaded; never overwrite a saved address.
      setAddrForm((prev) =>
        prev.id
          ? prev
          : {
              ...prev,
              title: prev.title || getNextAddressTitle() || '',
              phoneNumber: prev.phoneNumber || user.phoneNumber || '',
            },
      );
    });
  }, [status, session]);

  // Load saved addresses (only on initial auth)
  const addressesLoadedRef = useRef(false);
  useEffect(() => {
    if (addressesLoadedRef.current) return;
    const loadData = async () => {
      if (status !== 'authenticated' || !session?.user?.accessToken) return;
      addressesLoadedRef.current = true;
      setAddressesLoading(true);
      try {
        const service = new ProfileService(session.user.accessToken);
        const addrRes = await service.getUserAddresses();
        if (addrRes.succeeded && addrRes.data && addrRes.data.length > 0) {
          setSavedAddresses(addrRes.data);
          const persistedId = useCheckoutPersistStore.getState().selectedAddressId;
          const persistedAddr = persistedId && persistedId !== 'new'
            ? addrRes.data.find((a) => String(a.id) === persistedId)
            : null;
          if (persistedAddr) {
            selectAddressId(String(persistedAddr.id));
            setAddrForm(persistedAddr);
          } else {
            const defaultAddr = addrRes.data.find((a) => a.isDefault);
            const addrToSelect = defaultAddr || addrRes.data[0];
            if (addrToSelect) {
              selectAddressId(String(addrToSelect.id));
              setAddrForm(addrToSelect);
            }
          }
        } else {
          setSavedAddresses([]);
          selectAddressId('new');
        }
      } catch {
        // Silent fail
      } finally {
        setAddressesLoading(false);
        setAddressesReady(true);
      }
    };
    loadData();
  }, [status, session]);

  // Sync address form changes to shipping form
  useEffect(() => {
    setShipping((prev) => ({
      ...prev,
      address: addrForm,
      addressId: addrForm.id || undefined,
    }));
  }, [addrForm]);

  // Handle address selection from saved addresses
  const shippingRef = useRef(shipping);
  shippingRef.current = shipping;

  const handleAddressSelect = useCallback((value: string) => {
    // Radix Select can emit '' when its options re-render.
    if (!value) return;
    selectAddressId(value);
    const s = shippingRef.current;
    if (value === 'new') {
      setAddrForm({
        id: 0,
        userId: 0,
        title: getNextAddressTitle(),
        countryId: 0,
        countryName: '',
        stateProvinceId: 0,
        stateProvinceName: '',
        city: '',
        address1: '',
        zipPostalCode: '',
        phoneNumber: s.phone,
        isDefault: false,
      });
    } else {
      const addr = savedAddresses.find((a) => a.id === Number(value));
      if (addr) {
        setAddrForm({
          ...addr,
          phoneNumber: addr.phoneNumber || s.phone,
        });
      }
    }
  }, [savedAddresses, getNextAddressTitle, selectAddressId]);

  // Shipping field setter
  const setShippingField = useCallback(
    (field: keyof ShippingForm, value: string | boolean) => {
      setShipping((prev) => ({ ...prev, [field]: value }));
      if (field === 'note') {
        checkoutPersist.setCheckoutPersist({ shippingNote: String(value) });
      }
    },
    [checkoutPersist.setCheckoutPersist],
  );

  /* ── Calculations ─────────────────────────────────────────── */
  // Free shipping uses (subtotal − discount), matching OrderService.CreateOrder.
  const subtotal = totalPrice();
  const savings = totalSavings();
  const tax = 0;
  const payShippingNow = collectShippingNow(gateway.shippingPaymentMode, checkoutPersist.payShippingNow);
  const giftWrap = gateway.giftWrapEnabled && checkoutPersist.giftWrap;

  const discountAmount = useMemo(() => {
    if (!discountModel || !items || items.length === 0) return 0;

    return orderService.calculateDiscount(discountModel, items);
  }, [discountModel, items]);

  const amountAfterDiscount = subtotal - discountAmount;
  const baseShippingCost = shippingFee(gateway, amountAfterDiscount);
  const shippingCost = payShippingNow ? baseShippingCost : 0;
  const giftWrapCost =
    giftWrap ? gateway.giftWrapAmount : 0;
  const total = amountAfterDiscount + shippingCost + tax + giftWrapCost;

  // The balance API returns only the wallet for the current shop currency.
  const partial = gateway.wallet.allowPartialPayment;
  const storeCreditAllowed = gateway.method === PaymentMethod.Online && gateway.wallet.allowCheckout &&
    (partial || storeCreditBalance >= total);

  const storeCreditAmount = useMemo(() => {
    if (!applyStoreCredit || !storeCreditAllowed || storeCreditBalance <= 0) {
      return 0;
    }
    const requested =
      !partial || storeCreditInput == null ? storeCreditBalance : storeCreditInput;
    if (!Number.isFinite(requested) || requested <= 0) return 0;
    return Math.min(
      requested,
      storeCreditBalance,
      total,
    );
  }, [
    partial, applyStoreCredit,
    storeCreditAllowed,
    storeCreditBalance,
    storeCreditInput,
    total,
  ]);

  const payableTotal = Math.max(0, total - storeCreditAmount);

  useEffect(() => {
    if (!storeCreditAllowed && applyStoreCredit) {
      setApplyStoreCredit(false);
      setStoreCreditInput(null);
    }
  }, [storeCreditAllowed, applyStoreCredit]);

  useEffect(() => {
    const jwt = session?.user?.accessToken;
    if (!jwt) {
      setStoreCreditBalance(0);
      return;
    }
    let cancelled = false;
    const service = new MyOrderService(jwt);
    service.getStoreCreditBalance().then((res) => {
      if (cancelled) return;
      if (res.succeeded && res.data) {
        setStoreCreditBalance(res.data.currencyType === gateway.currency ? res.data.availableBalance : 0);
      } else {
        setStoreCreditBalance(0);
      }
    }).catch(() => {
      if (!cancelled) setStoreCreditBalance(0);
    });
    return () => {
      cancelled = true;
    };
  }, [session?.user?.accessToken, gateway.currency]);

  const handlePayShippingNowChange = useCallback((value: boolean) => {
    checkoutPersist.setCheckoutPersist({ payShippingNow: value });
  }, [checkoutPersist.setCheckoutPersist]);

  const handleGiftWrapChange = useCallback((value: boolean) => {
    checkoutPersist.setCheckoutPersist({ giftWrap: value });
  }, [checkoutPersist.setCheckoutPersist]);

  /* ── Promo Code ───────────────────────────────────────────── */
  const handleApplyPromo = useCallback(async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;

    try {
      const result = await orderService.getDiscount({ couponCode: code });
      if (result.succeeded && result.data) {
        setAppliedPromo(code);
        setDiscountModel(result.data);
        checkoutPersist.setCheckoutPersist({ appliedDiscount: result.data });
        setPromoError('');
        setPromoInput('');
        setShowPromoInput(false);
      } else {
        setPromoError(t('invalidCode'));
      }
    } catch {
      setPromoError(t('invalidCode'));
    }
  }, [promoInput, t, checkoutPersist.setCheckoutPersist, session]);

  const handleRemovePromo = useCallback(() => {
    setAppliedPromo(null);
    setDiscountModel(null);
    checkoutPersist.setCheckoutPersist({ appliedDiscount: null });
    setPromoInput('');
  }, [checkoutPersist.setCheckoutPersist]);

  /* ── Validation ───────────────────────────────────────────── */
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validatePayment = useCallback((): boolean => true, []);

  /* ── Step Navigation ──────────────────────────────────────── */
  const goToStep = useCallback((step: CheckoutStep, dir?: 1 | -1) => {
    setDirection(dir ?? (step > currentStep ? 1 : -1));
    setCurrentStep(step);
    checkoutPersist.setCheckoutPersist({ currentStep: step });
    setErrors({});
    setPlaceOrderError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep, checkoutPersist.setCheckoutPersist]);

  const handleContinueShipping = useCallback(async () => {
    // Validate contact info
    const contactErrors: Record<string, string> = {};
    if (!shipping.fullName.trim()) contactErrors.fullName = t('fieldRequired');
    // Validate address form
    const addrErrors: Record<string, string> = {};
    if (!addrForm.title?.trim()) addrErrors.title = t('fieldRequired');
    if (!addrForm.address1?.trim()) addrErrors.address1 = t('fieldRequired');
    if (!addrForm.countryId) addrErrors.country = t('fieldRequired');
    if (!addrForm.stateProvinceId) addrErrors.state = t('fieldRequired');
    if (!addrForm.city?.trim()) addrErrors.city = t('fieldRequired');
    if (!addrForm.phoneNumber?.trim()) addrErrors.phoneNumber = t('fieldRequired');

    // Merge all errors
    const allErrors = { ...contactErrors, ...addrErrors };
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      return;
    }

    if (session?.user?.accessToken) {
      setIsPlacing(true);
      try {
        // Contact info is the delivery recipient and is sent with CreateOrder.
        // Do not overwrite the account profile when shipping to another person.
        const profileService = new ProfileService(session.user.accessToken);

        if (selectedAddressId === 'new') {
          const res = await profileService.addAddress(addrForm);
          if (res.succeeded && res.data) {
            const newAddr = { ...addrForm, ...res.data };
            setSavedAddresses((prev) => [...prev, newAddr]);
            selectAddressId(String(res.data!.id));
            setAddrForm(newAddr);
            setShipping((prev) => ({ ...prev, addressId: res.data!.id }));
            toast.success(t('addressSaved'));
          } else {
            toast.error(res.message || t('addressSaveFailed'));
            setIsPlacing(false);
            return;
          }
        } else {
          // Only call update if the address was actually modified
          const original = savedAddresses.find((a) => a.id === Number(selectedAddressId));
          const addrChanged = !original || JSON.stringify(addrForm) !== JSON.stringify(original);
          if (addrChanged) {
            const res = await profileService.updateAddress(addrForm);
            if (!res.succeeded) {
              toast.error(res.message || t('addressUpdateFailed'));
              setIsPlacing(false);
              return;
            }
            setSavedAddresses((prev) =>
              prev.map((a) => (a.id === addrForm.id ? addrForm : a)),
            );
          }
          selectAddressId(String(addrForm.id));
          setShipping((prev) => ({ ...prev, addressId: addrForm.id }));
        }
      } catch {
        toast.error(t('addressSaveFailed'));
        setIsPlacing(false);
        return;
      } finally {
        setIsPlacing(false);
      }
    }

    goToStep(2);
  }, [shipping, addrForm, selectedAddressId, savedAddresses, session, goToStep, selectAddressId, t]);

  // Restored step 2/3 without a usable saved address → send the customer back to pick one.
  useEffect(() => {
    if (!addressesReady || hasPendingPaymentResult) return;
    if ((currentStep === 2 || currentStep === 3) && !addrForm.id) {
      toast.error(t('deliveryAddressMissing'));
      goToStep(1, -1);
    }
  }, [addressesReady, currentStep, addrForm.id, hasPendingPaymentResult]);

  const handleContinuePayment = useCallback(() => {
    if (validatePayment()) goToStep(3);
  }, [validatePayment, goToStep]);

  /* ── Payment helpers (create order vs retry payment) ───────── */
  const buildOrderFingerprint = useCallback((order: CreateOrderRequest): string => {
    const items = [...order.items]
      .map((item) => ({
        productVariantId: item.productVariantId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      }))
      .sort((a, b) => a.productVariantId - b.productVariantId);

    return JSON.stringify({
      addressId: order.addressId ?? null,
      shippingMethodId: order.shippingMethodId ?? null,
      payShippingNow: order.payShippingNow,
      paymentMethodId: order.paymentMethodId ?? null,
      // Prevent retrying a pending order with another processor.
      paymentProviderId: order.paymentProviderId ?? null,
      recipientName: order.recipientName ?? null,
      recipientEmail: order.recipientEmail ?? null,
      recipientPhone: order.recipientPhone ?? null,
      discountId: order.discountId ?? null,
      finalPrice: order.finalPrice,
      storeCreditAmount: order.storeCreditAmount ?? 0,
      giftWrap: order.giftWrap ?? false,
      orderNote: (order.orderNote ?? '').trim(),
      items,
    });
  }, []);

  const redirectToPaymentGateway = useCallback(
    (data: { orderId: number; redirectUrl?: string | null }) => {
      if (data.orderId > 0) {
        checkoutPersist.setCheckoutPersist({ pendingOrderId: data.orderId });
      }
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return true;
      }
      return false;
    },
    [checkoutPersist.setCheckoutPersist],
  );

  /** True when backend no longer has a usable pending order (expired, cancelled, or missing). */
  const isPendingOrderGone = useCallback((result: Result<unknown>) => {
    if (result.status === ResultStatusEnum.NotFound) return true;
    const message = (result.message || '').toLowerCase();
    return (
      message.includes('not found') ||
      message.includes('only pending') ||
      message.includes('cancelled')
    );
  }, []);

  const clearPendingOrderLocally = useCallback(() => {
    checkoutPersist.setCheckoutPersist({
      pendingOrderId: null,
      pendingOrderFingerprint: null,
    });
  }, [checkoutPersist.setCheckoutPersist]);

  /** Retry gateway payment for an already-created pending order. */
  const retryPaymentForOrder = useCallback(
    async (
      orderId: number,
    ): Promise<{
      ok: boolean;
      message?: string;
      orderGone?: boolean;
      /** Settled without gateway (store credit / already paid). */
      paidWithoutRedirect?: boolean;
      orderId?: number;
    }> => {
      const result = await orderService.retryPayment(orderId);

      if (!result.succeeded && isPendingOrderGone(result)) {
        clearPendingOrderLocally();
        return {
          ok: false,
          orderGone: true,
          message: t('pendingOrderExpired'),
        };
      }

      const payment = result.data;
      const resolvedOrderId = payment?.orderId ?? orderId;

      if (result.succeeded && payment?.redirectUrl) {
        if (resolvedOrderId > 0) {
          checkoutPersist.setCheckoutPersist({pendingOrderId: resolvedOrderId});
        }
        redirectToPaymentGateway(payment);
        return {ok: true, orderId: resolvedOrderId};
      }

      // Full store credit or already paid — no gateway URL.
      if (result.succeeded && resolvedOrderId > 0) {
        return {
          ok: true,
          paidWithoutRedirect: true,
          orderId: resolvedOrderId,
        };
      }

      return {
        ok: false,
        message: result.message || t('retryPaymentFailed'),
        orderId: resolvedOrderId > 0 ? resolvedOrderId : undefined,
      };
    },
    [
      checkoutPersist.setCheckoutPersist,
      clearPendingOrderLocally,
      isPendingOrderGone,
      redirectToPaymentGateway,
      t,
      session?.user?.accessToken,
    ],
  );

  const goToOrderSuccess = useCallback(
    (orderId: number) => {
      clearCartMutation.mutate();
      checkoutPersist.clearCheckoutPersist();
      setOrderNumber(`ORD-${orderId}`);
      setConfirmedOrderId(orderId);
      setPaymentResult('success');
      goToStep(4, 1);
    },
    [clearCartMutation, checkoutPersist, goToStep],
  );

  /** Cancel unpaid pending order (releases inventory reservation) and clear local pending state. */
  const cancelPendingOrder = useCallback(
    async (orderId: number, reason: 'changed' | 'manual' = 'changed') => {
      try {
        const result = await orderService.cancelMyOrder(orderId);
        if (result.succeeded) {
          if (reason === 'changed') {
            toast.success(t('pendingOrderCancelled'));
          }
        } else if (isPendingOrderGone(result)) {
          // Already expired/cancelled on the server — clear quietly and continue.
          if (reason === 'changed') {
            toast.message(t('pendingOrderExpired'));
          }
        } else {
          toast.error(result.message || t('cancelOrderFailed'));
          return false;
        }
      } catch {
        toast.error(t('cancelOrderFailed'));
        return false;
      }
      clearPendingOrderLocally();
      return true;
    },
    [clearPendingOrderLocally, isPendingOrderGone, t, session?.user?.accessToken],
  );

  const handlePlaceOrder = useCallback(async () => {
    if (gateway.method == null || !gateway.shippingAvailable) return;
    if (!session?.user?.accessToken) {
      toast.error(t('loginRequired'));
      router.push('/login?callbackUrl=/checkout');
      return;
    }

    if (!shipping.addressId) {
      toast.error(t('deliveryAddressMissing'));
      goToStep(1, -1);
      return;
    }

    setPlaceOrderError(null);
    setIsPlacing(true);
    try {
      // Refresh local cart prices from server so FinalPrice matches CreateOrder (server SellPrice).
      let orderItems = items;
      try {
        const cartResult = await orderService.getMyCartItems();
        if (cartResult.succeeded && cartResult.data && cartResult.data.length > 0) {
          const priceByVariantId = new Map(
            cartResult.data.map((c) => [c.variant.id, c.variant] as const),
          );
          orderItems = items.map((local) => {
            const serverVariant = priceByVariantId.get(local.variant.id);
            if (!serverVariant) return local;
            return {
              ...local,
              variant: {
                ...local.variant,
                sellPrice: serverVariant.sellPrice,
                oldSellPrice: serverVariant.oldSellPrice,
              },
            };
          });
          useCartStore.getState().setItems(orderItems);
        }
      } catch {
        // Continue with local prices; backend still overwrites UnitPrice from SellPrice.
      }

      const syncedSubtotal = orderItems.reduce(
        (sum, item) => sum + item.variant.sellPrice * item.quantity,
        0,
      );
      const syncedDiscount =
        discountModel && orderItems.length > 0
          ? orderService.calculateDiscount(discountModel, orderItems)
          : 0;
      const syncedAfterDiscount = syncedSubtotal - syncedDiscount;
      // Recalculate shipping from the refreshed cart using the same terms shown during review.
      const syncedBaseShipping = shippingFee(gateway, syncedAfterDiscount);
      const syncedShippingCost = payShippingNow ? syncedBaseShipping : 0;
      const syncedGiftWrapCost =
        giftWrap ? gateway.giftWrapAmount : 0;
      const syncedTotal =
        syncedAfterDiscount + syncedShippingCost + syncedGiftWrapCost;

      const shippingNoteParts = [
        shipping.note?.trim(),
        !payShippingNow && syncedBaseShipping > 0
          ? t('shippingDueOnDeliveryNote', {
              amount: String(syncedBaseShipping),
            })
          : null,
      ].filter(Boolean);

      // Never silently switch a full-wallet order to an online charge after a price refresh.
      if (!partial && storeCreditAmount > 0 && storeCreditAmount !== syncedTotal) {
        setPlaceOrderError(t('walletTotalChanged'));
        return;
      }

      const creditForOrder =
        !storeCreditAllowed
          ? 0
          : Math.min(
              storeCreditAmount,
              storeCreditBalance,
              syncedTotal,
            );

      const order: CreateOrderRequest = {
        addressId: shipping.addressId || null,
        shippingMethodId: gateway.shippingMethodId,
        shippingRevision: gateway.shippingRevision,
        payShippingNow: payShippingNow,
        paymentMethodId: gateway.method,
        paymentProviderId: gateway.provider,
        orderNote: shippingNoteParts.join('\n') || '',
        discountId: discountModel?.id ?? null,
        finalPrice: syncedTotal,
        storeCreditAmount: creditForOrder,
        giftWrap,
        expectedGiftWrapAmount: giftWrap ? gateway.giftWrapAmount : undefined,
        recipientName: shipping.fullName?.trim() || null,
        recipientEmail: shipping.email?.trim() || null,
        recipientPhone: shipping.phone?.trim() || null,
        items: orderItems.map((item) => ({
          productVariantId: item.variant.id,
          quantity: item.quantity,
          unitPrice: item.variant.sellPrice,
        } as CreateOrderItemRequest)),
      };

      const fingerprint = buildOrderFingerprint(order);
      const pendingOrderId = checkoutPersist.pendingOrderId;
      const pendingFingerprint = checkoutPersist.pendingOrderFingerprint;

      // Pending unpaid order exists
      if (pendingOrderId && pendingOrderId > 0) {
        // Checkout unchanged → only retry payment (do not create another order)
        if (pendingFingerprint && pendingFingerprint === fingerprint) {
          const retry = await retryPaymentForOrder(pendingOrderId);
          if (retry.ok && retry.paidWithoutRedirect && retry.orderId) {
            goToOrderSuccess(retry.orderId);
            return;
          }
          if (retry.ok) {
            return;
          }
          // Expired/missing on server → fall through and create a fresh order
          if (!retry.orderGone) {
            setPlaceOrderError(retry.message || t('retryPaymentFailed'));
            return;
          }
          toast.message(t('pendingOrderExpired'));
        } else {
          // Checkout changed → cancel old order (release reservation) then create a new one
          // Keep the old order reference if cancellation fails so a disputed capture cannot trigger a new order.
          if (!await cancelPendingOrder(pendingOrderId, 'changed')) return;
        }
      }

      const result = await orderService.createOrder(order);
      const orderId = result.data?.orderId ?? 0;

      // Backend commits the order before preparing payment; OrderId is returned even when payment fails
      if (orderId > 0) {
        if (result.succeeded && result.data?.redirectUrl) {
          checkoutPersist.setCheckoutPersist({
            pendingOrderId: orderId,
            pendingOrderFingerprint: fingerprint,
          });
          try {
            sessionStorage.removeItem(CONFIG.PENDING_PAYMENT_KIND_KEY);
          } catch {
            /* ignore */
          }
          redirectToPaymentGateway(result.data);
          return;
        }

        // COD or fully covered by store credit: no gateway redirect → confirmation
        if (result.succeeded) {
          goToOrderSuccess(orderId);
          return;
        }

        // Order saved, payment preparation failed → retry (or complete if already paid via credit)
        checkoutPersist.setCheckoutPersist({
          pendingOrderId: orderId,
          pendingOrderFingerprint: fingerprint,
        });
        const retry = await retryPaymentForOrder(orderId);
        if (retry.ok && retry.paidWithoutRedirect && retry.orderId) {
          goToOrderSuccess(retry.orderId);
          return;
        }
        if (retry.ok) {
          return;
        }
        setPlaceOrderError(retry.message || result.message || t('orderFailed'));
        return;
      }

      setPlaceOrderError(result.message || t('orderFailed'));
    } catch {
      setPlaceOrderError(t('orderFailed'));
    } finally {
      setIsPlacing(false);
    }
  }, [
    session,
    shipping,
    gateway,
    storeCreditAllowed,
    payShippingNow,
    giftWrap,
    items,
    checkoutPersist.pendingOrderId,
    checkoutPersist.pendingOrderFingerprint,
    checkoutPersist.setCheckoutPersist,
    buildOrderFingerprint,
    cancelPendingOrder,
    redirectToPaymentGateway,
    retryPaymentForOrder,
    goToOrderSuccess,
    router,
    t,
    discountModel,
    partial, storeCreditAmount,
    storeCreditBalance,
  ]);

  const handleDownloadInvoice = useCallback(
    async (orderId: number) => {
      if (!session?.user?.accessToken) {
        toast.error(t('loginRequired'));
        router.push('/login?callbackUrl=/checkout');
        return;
      }
      await orderService.downloadInvoice(orderId);
    },
    [session?.user?.accessToken, router, t],
  );

  /* ── Retry failed payment (confirmation step) ─────────────── */
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetryPayment = useCallback(async () => {
    const orderId = checkoutPersist.pendingOrderId;

    // No pending order (e.g. session storage lost) → go back to review and place again
    if (!orderId) {
      setPaymentResult(null);
      setPaymentFailureMessage(null);
      goToStep(3, -1);
      return;
    }

    if (!session?.user?.accessToken) {
      toast.error(t('loginRequired'));
      router.push('/login?callbackUrl=/checkout');
      return;
    }

    setIsRetrying(true);
    try {
      const retry = await retryPaymentForOrder(orderId);
      if (retry.ok && retry.paidWithoutRedirect && retry.orderId) {
        goToOrderSuccess(retry.orderId);
        return;
      }
      if (!retry.ok) {
        if (retry.orderGone) {
          toast.message(t('pendingOrderExpired'));
          setPaymentResult(null);
          setPaymentFailureMessage(null);
          goToStep(3, -1);
          return;
        }
        const message = retry.message || t('retryPaymentFailed');
        setPaymentFailureMessage(message);
        toast.error(message);
      }
    } catch {
      setPaymentFailureMessage(t('retryPaymentFailed'));
      toast.error(t('retryPaymentFailed'));
    } finally {
      setIsRetrying(false);
    }
  }, [
    checkoutPersist.pendingOrderId,
    retryPaymentForOrder,
    goToOrderSuccess,
    session,
    goToStep,
    router,
    t,
  ]);

  /* ── Auth Loading / Redirect ──────────────────────────────────── */
  if (status === 'loading' || status === 'unauthenticated' || gatewayLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-ecommerce-surface gap-4">
        <Loader2 size={32} className="text-ecommerce-red animate-spin" />
        <p className="text-sm text-ecommerce-text-muted">
          {status === 'unauthenticated' ? t('loginRequired') : t('loading')}
        </p>
      </div>
    );
  }

  /* ── Empty Cart ───────────────────────────────────────────── */
  // Check currency before checkout, but allow callbacks for previously placed orders to display their result.
  if (currentStep < 4 && items.some(item => item.variant.currencyType && item.variant.currencyType !== gateway.currency)
      && gateway.method != null) {
    return <main className="p-12 text-center" role="alert">{t('currencyMismatch')}</main>;
  }
  if (gateway.method == null && currentStep < 4 && items.length > 0) {
    return <main className="p-12 text-center" role="alert">{t('gatewayUnavailable')}</main>;
  }

  if (!gateway.shippingAvailable && currentStep < 4 && items.length > 0) {
    return <main className="p-12 text-center" role="alert">{t('shippingUnavailable')}</main>;
  }

  if (items.length === 0 && currentStep < 4 && !hasPendingPaymentResult && !paymentResult) {
    return <EmptyCart />;
  }

  /* ── Step progress data ───────────────────────────────────── */
  const steps = [
    { num: 1 as const, label: t('step1') },
    { num: 2 as const, label: t('step2') },
    { num: 3 as const, label: t('step3') },
    { num: 4 as const, label: t('step4') },
  ];

  /* ── Render ───────────────────────────────────────────────── */
  return (
    <GatewayContext.Provider value={gateway}>
      <Header />
      <div className="min-h-screen flex flex-col bg-white dark:bg-ecommerce-surface">
        {/* Breadcrumb bar */}
        <div className="border-b border-ecommerce-border bg-ecommerce-surface">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
              <Link
                href="/products"
                className="text-ecommerce-text-muted hover:text-ecommerce-text-primary transition-colors"
              >
                {t('breadcrumbHome')}
              </Link>
              {isRTL ? <ChevronLeft size={14} className="text-ecommerce-text-muted" /> : <ChevronRight size={14} className="text-ecommerce-text-muted" />}
              <span className="text-ecommerce-text-muted">{t('breadcrumbCart')}</span>
              {isRTL ? <ChevronLeft size={14} className="text-ecommerce-text-muted" /> : <ChevronRight size={14} className="text-ecommerce-text-muted" />}
              <span className="font-medium text-ecommerce-text-primary">{t('breadcrumbCheckout')}</span>
            </nav>
          </div>
        </div>

        {/* Page header */}
        <div className="bg-ecommerce-surface border-b border-ecommerce-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
            <div className="flex items-center gap-4">
              {currentStep < 4 && (
                <Link href="/products" className="hidden sm:block">
                  <button type='button' className="w-9 h-9 rounded-lg bg-ecommerce-surface-hover flex items-center justify-center hover:bg-ecommerce-border transition-colors">
                    {isRTL ? <ArrowRight size={16} className="text-ecommerce-text-secondary" /> : <ArrowLeft size={16} className="text-ecommerce-text-secondary" />}
                  </button>
                </Link>
              )}
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-ecommerce-text-primary">
                  {currentStep === 4
                    ? (paymentResult === 'failed' ? t('paymentFailed') : t('orderConfirmed'))
                    : t('title')}
                </h1>
                <p className="text-xs text-ecommerce-text-muted mt-0.5 hidden sm:block">
                  {t('itemsInCart', { count: totalItems() })}
                </p>
              </div>
            </div>
          </div>
        </div>

        <main className="flex-1">
          {currentStep < 4 && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {/* Step Progress Indicator */}
              <StepProgress currentStep={currentStep} steps={steps} />

              {/* Mobile Order Summary (collapsible accordion) */}
              <Accordion type="single" collapsible defaultValue="summary" className="md:hidden mb-6">
                <AccordionItem value="summary" className="border-ecommerce-border">
                  <AccordionTrigger className="text-sm font-bold text-ecommerce-text-primary hover:no-underline py-3">
                    <div className="flex items-center gap-2">
                      {t('cartSummary')} ({t('itemsCount', { count: totalItems() })})
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <OrderSummary
                      items={items}
                      appliedPromo={appliedPromo}
                      showPromoInput={showPromoInput}
                      promoInput={promoInput}
                      promoError={promoError}
                      subtotal={subtotal}
                      savings={savings}
                      shippingCost={shippingCost}
                      baseShippingCost={baseShippingCost}
                      payShippingNow={payShippingNow}
                      tax={tax}
                      discountAmount={discountAmount}
                      storeCreditBalance={storeCreditBalance}
                      storeCreditAmount={storeCreditAmount}
                      applyStoreCredit={applyStoreCredit}
                      storeCreditInput={storeCreditInput}
                      storeCreditAllowed={storeCreditAllowed}
                      onApplyStoreCreditChange={setApplyStoreCredit}
                      onStoreCreditInputChange={partial ? setStoreCreditInput : undefined}
                      giftWrap={giftWrap}
                      giftWrapCost={giftWrapCost}
                      onGiftWrapChange={handleGiftWrapChange}
                      total={total}
                      payableTotal={payableTotal}
                      discount={discountModel}
                      onApplyPromo={handleApplyPromo}
                      onRemovePromo={handleRemovePromo}
                      onPromoInputChange={setPromoInput}
                      onPromoInputClearError={() => setPromoError('')}
                      onShowPromoInput={() => setShowPromoInput(true)}
                      onKeyDown={(e) => e.key === 'Enter' && handleApplyPromo()}
                    />
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              {/* Main layout: content + sidebar */}
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Main content (left) */}
                <div className="flex-1 min-w-0">
                  <Card className="border-ecommerce-border bg-white dark:bg-ecommerce-surface">
                    <CardContent className="p-4 sm:p-6 lg:p-8">
                      <AnimatePresence mode="wait" custom={direction}>
                        <motion.div
                          key={currentStep}
                          custom={direction}
                          initial={{ opacity: 0, x: direction * 40 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: direction * -40 }}
                          transition={{ duration: 0.25, ease: 'easeInOut' }}
                        >
                          {currentStep === 1 && (
                            <ShippingStep
                              isRTL={isRTL}
                              shipping={shipping}
                              errors={errors}
                              savedAddresses={savedAddresses}
                              selectedAddressId={selectedAddressId}
                              addrForm={addrForm}
                              isSaving={isPlacing}
                              baseShippingCost={baseShippingCost}
                              payShippingNow={payShippingNow}
                              onPayShippingNowChange={handlePayShippingNowChange}
                              onSetShippingField={setShippingField}
                              onSetAddrForm={setAddrForm}
                              onAddressSelect={handleAddressSelect}
                              onContinue={handleContinueShipping}
                            />
                          )}
                          {currentStep === 2 && (
                            <PaymentStep
                              isRTL={isRTL}
                              payment={payment}
                              onBack={() => goToStep(1, -1)}
                              onContinue={handleContinuePayment}
                            />
                          )}
                          {currentStep === 3 && (
                            <ReviewStep
                              isRTL={isRTL}
                              items={items}
                              shipping={shipping}
                              payment={payment}
                              subtotal={subtotal}
                              savings={savings}
                              shippingCost={shippingCost}
                              baseShippingCost={baseShippingCost}
                              payShippingNow={payShippingNow}
                              tax={tax}
                              discountAmount={discountAmount}
                              storeCreditAmount={storeCreditAmount}
                              giftWrap={giftWrap}
                              giftWrapCost={giftWrapCost}
                              total={total}
                              payableTotal={payableTotal}
                              appliedPromo={appliedPromo}
                              showPromoInput={showPromoInput}
                              promoInput={promoInput}
                              promoError={promoError}
                              isPlacing={isPlacing}
                              onGoToStep={goToStep}
                              onApplyPromo={handleApplyPromo}
                              onRemovePromo={handleRemovePromo}
                              onShowPromoInput={() => setShowPromoInput(true)}
                              onPromoInputChange={setPromoInput}
                              onPromoInputClearError={() => setPromoError('')}
                              onPlaceOrder={handlePlaceOrder}
                              stockIssues={stockIssues}
                              onRemoveItem={handleRemoveItem}
                              onUpdateQuantity={handleUpdateQuantity}
                              placeOrderError={placeOrderError}
                              onClearPlaceOrderError={() => setPlaceOrderError(null)}
                            />
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </CardContent>
                  </Card>
                </div>

                {/* Sticky sidebar (desktop only) */}
                <div className="hidden md:block w-full lg:w-[380px] xl:w-[400px] shrink-0">
                  <div className="lg:sticky lg:top-6">
                    <OrderSummary
                      items={items}
                      appliedPromo={appliedPromo}
                      showPromoInput={showPromoInput}
                      promoInput={promoInput}
                      promoError={promoError}
                      subtotal={subtotal}
                      savings={savings}
                      shippingCost={shippingCost}
                      baseShippingCost={baseShippingCost}
                      payShippingNow={payShippingNow}
                      tax={tax}
                      discountAmount={discountAmount}
                      storeCreditBalance={storeCreditBalance}
                      storeCreditAmount={storeCreditAmount}
                      applyStoreCredit={applyStoreCredit}
                      storeCreditInput={storeCreditInput}
                      storeCreditAllowed={storeCreditAllowed}
                      onApplyStoreCreditChange={setApplyStoreCredit}
                      onStoreCreditInputChange={partial ? setStoreCreditInput : undefined}
                      giftWrap={giftWrap}
                      giftWrapCost={giftWrapCost}
                      onGiftWrapChange={handleGiftWrapChange}
                      total={total}
                      payableTotal={payableTotal}
                      discount={discountModel}
                      onApplyPromo={handleApplyPromo}
                      onRemovePromo={handleRemovePromo}
                      onPromoInputChange={setPromoInput}
                      onPromoInputClearError={() => setPromoError('')}
                      onShowPromoInput={() => setShowPromoInput(true)}
                      onKeyDown={(e) => e.key === 'Enter' && handleApplyPromo()}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Confirmation Step - full width */}
          {currentStep === 4 && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <Card className="border-ecommerce-border bg-white dark:bg-ecommerce-surface">
                <CardContent className="p-4 sm:p-6 lg:p-8">
                  <ConfirmationStep
                    orderNumber={orderNumber}
                    orderId={confirmedOrderId ?? checkoutPersist.pendingOrderId}
                    email={shipping.email || session?.user?.email || ''}
                    paymentResult={paymentResult ?? 'success'}
                    failureMessage={paymentFailureMessage}
                    onRetry={handleRetryPayment}
                    onDownloadInvoice={handleDownloadInvoice}
                    isRetrying={isRetrying}
                    baseShippingCost={baseShippingCost}
                    payShippingNow={payShippingNow}
                  />
                </CardContent>
              </Card>
            </div>
          )}
        </main>

        <BackToTop />
        <MobileBottomNav />
      </div>
      <Footer />
    </GatewayContext.Provider>
  );
}
