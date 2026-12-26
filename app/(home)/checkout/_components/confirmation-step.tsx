'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import {
  CheckCircle2, ShoppingBag, Truck, Package, Download, XCircle, RotateCcw,
  Loader2, Mail,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@(home)/_components/ui/button';
import { Separator } from '@(home)/_components/ui/separator';
import CONFIG from '@root/config';
import CurrencyViewer from '@root/utils/CurrencyViewer';

export type PaymentResultStatus = 'success' | 'failed';

interface ConfirmationStepProps {
  orderNumber: string;
  orderId?: number | null;
  email: string;
  paymentResult?: PaymentResultStatus;
  failureMessage?: string | null;
  onRetry?: () => void;
  onDownloadInvoice?: (orderId: number) => Promise<void>;
  isRetrying?: boolean;
  baseShippingCost?: number;
  payShippingNow?: boolean;
}

export function ConfirmationStep({
  orderNumber,
  orderId,
  email,
  paymentResult = 'success',
  failureMessage,
  onRetry,
  onDownloadInvoice,
  isRetrying = false,
  baseShippingCost = 0,
  payShippingNow = true,
}: Readonly<ConfirmationStepProps>) {
  const t = useTranslations('homepage.paymentPage');
  const isSuccess = paymentResult === 'success';
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadInvoice = async () => {
    if (!orderId || !onDownloadInvoice) {
      toast.error(t('invoiceUnavailable'));
      return;
    }

    setIsDownloading(true);
    try {
      await onDownloadInvoice(orderId);
      toast.success(t('invoiceDownloaded'));
    } catch (error) {
      const message = error instanceof Error ? error.message : t('invoiceDownloadFailed');
      toast.error(message || t('invoiceDownloadFailed'));
    } finally {
      setIsDownloading(false);
    }
  };

  if (!isSuccess) {
    return (
      <div className="flex flex-col items-center text-center py-8 px-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
          className="w-24 h-24 rounded-full bg-ecommerce-red/15 flex items-center justify-center mb-6"
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 150, delay: 0.3 }}
          >
            <XCircle size={48} className="text-ecommerce-red" />
          </motion.div>
        </motion.div>

        <motion.h1
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-2xl sm:text-3xl font-extrabold text-ecommerce-text-primary mb-2"
        >
          {t('paymentFailed')}
        </motion.h1>

        <motion.p
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-sm text-ecommerce-text-muted max-w-md mb-8"
        >
          {failureMessage || t('paymentFailedDesc')}
        </motion.p>

        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-3 w-full max-w-sm"
        >
          {onRetry && (
            <Button
              onClick={onRetry}
              disabled={isRetrying}
              className="flex-1 h-12 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white rounded-xl font-semibold text-sm gap-2 transition-all hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {isRetrying ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <RotateCcw size={16} />
              )}
              {isRetrying ? t('redirectingToGateway') : t('retryPayment')}
            </Button>
          )}
          <Link href="/products" className="flex-1">
            <Button
              variant="outline"
              className="w-full h-12 rounded-xl font-semibold text-sm gap-2 border-ecommerce-border text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-all hover:scale-105"
            >
              <ShoppingBag size={16} />
              {t('continueShopping')}
            </Button>
          </Link>
        </motion.div>

        <motion.p
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-xs text-ecommerce-text-muted mt-6"
        >
          {t('contactSupport')}
        </motion.p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center py-8 px-4">
      {/* Success animation */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
        className="w-24 h-24 rounded-full bg-ecommerce-emerald/15 flex items-center justify-center mb-6"
      >
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 150, delay: 0.3 }}
        >
          <CheckCircle2 size={48} className="text-ecommerce-emerald" />
        </motion.div>
      </motion.div>

      <motion.h1
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-2xl sm:text-3xl font-extrabold text-ecommerce-text-primary mb-2"
      >
        {t('orderPlaced')}
      </motion.h1>

      <motion.p
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-sm text-ecommerce-text-muted max-w-md mb-8"
      >
        {t('orderPlacedDesc')}
      </motion.p>

      {/* Order Number */}
      {orderNumber && (
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="w-full max-w-sm p-4 rounded-xl bg-ecommerce-surface-hover border border-ecommerce-border mb-6"
        >
          <p className="text-xs text-ecommerce-text-muted mb-1">{t('trackingCode')}</p>
          <p className="text-lg font-bold text-ecommerce-text-primary font-mono">{orderNumber}</p>
        </motion.div>
      )}

      {/* Estimated delivery */}
      <motion.div
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="flex items-center gap-3 p-4 rounded-xl bg-ecommerce-emerald/10 border border-ecommerce-emerald/20 mb-6"
      >
        <Package size={20} className="text-ecommerce-emerald shrink-0" />
        <div className="text-start">
          <p className="text-sm font-semibold text-ecommerce-emerald">{t('estimatedDelivery')}</p>
          <p className="text-xs text-ecommerce-emerald/70">{t('deliveryDays')}</p>
        </div>
      </motion.div>

      {/* Email confirmation */}
      <motion.p
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-xs text-ecommerce-text-muted mb-8"
      >
        {t('emailConfirmation', { email: email || 'your email' })}
      </motion.p>

      {/* Action buttons */}
      <motion.div
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="flex flex-col sm:flex-row gap-3 w-full max-w-sm"
      >
        <Link href="/profile" className="flex-1">
          <Button className="w-full h-12 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white rounded-xl font-semibold text-sm gap-2 transition-all hover:scale-105">
            <Truck size={16} />
            {t('trackOrder')}
          </Button>
        </Link>
        <Link href="/products" className="flex-1">
          <Button
            variant="outline"
            className="w-full h-12 rounded-xl font-semibold text-sm gap-2 border-ecommerce-border text-ecommerce-text-primary hover:bg-ecommerce-surface-hover transition-all hover:scale-105"
          >
            <ShoppingBag size={16} />
            {t('continueShopping')}
          </Button>
        </Link>
      </motion.div>

      {/* Extra links */}
      <motion.div
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.0 }}
        className="flex items-center gap-4 mt-8"
      >
        <button
          type="button"
          onClick={handleDownloadInvoice}
          disabled={isDownloading || !orderId}
          className="flex items-center gap-1.5 text-xs text-ecommerce-text-muted hover:text-ecommerce-red transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isDownloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
          {isDownloading ? t('downloadingInvoice') : t('downloadInvoice')}
        </button>
        <Separator orientation="vertical" className="h-4 bg-ecommerce-border" />
        <a
          href={"mailto:" + CONFIG.CONTACT_EMAIL}
          className="flex items-center gap-1.5 text-xs text-ecommerce-text-muted hover:text-ecommerce-red transition-colors"
        >
          <Mail size={14} />
          {t('needHelp')}
        </a>
      </motion.div>

      {/* Need help */}
      <motion.p
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.1 }}
        className="text-xs text-ecommerce-text-muted mt-6"
      >
        {t('contactSupport')}
      </motion.p>
    </div>
  );
}
