'use client';

import { useTranslations } from 'next-intl';
import { ChevronRight, MapPin, Loader2, ChevronLeft, Truck, Package } from 'lucide-react';
import { Button } from '@(home)/_components/ui/button';
import { Label } from '@(home)/_components/ui/label';
import { Separator } from '@(home)/_components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@(home)/_components/ui/select';
import AddressModel from '@root/app/dashboard/(ecommerce)/_types/Common/AddressModel';
import { AddressForm } from '@(home)/_components/shared/address-form';
import { PhoneInput } from '@(home)/_components/shared/phone-input';
import { FormField } from './form-field';
import { ShippingForm } from './types';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import {useGateway} from '../gateway';
import {INPUT_LIMITS} from '@(home)/_lib/input-limits';

interface ShippingStepProps {
  isRTL: boolean;
  shipping: ShippingForm;
  errors: Record<string, string>;
  savedAddresses: AddressModel[];
  selectedAddressId: string;
  addrForm: AddressModel;
  isSaving?: boolean;
  baseShippingCost: number;
  payShippingNow: boolean;
  onPayShippingNowChange: (value: boolean) => void;
  onSetShippingField: (field: keyof ShippingForm, value: string | boolean) => void;
  onSetAddrForm: (form: AddressModel) => void;
  onAddressSelect: (value: string) => void;
  onContinue: () => void;
}

export function ShippingStep({
  isRTL,
  shipping,
  errors,
  savedAddresses,
  selectedAddressId,
  addrForm,
  isSaving = false,
  baseShippingCost,
  payShippingNow,
  onPayShippingNowChange,
  onSetShippingField,
  onSetAddrForm,
  onAddressSelect,
  onContinue,
}: Readonly<ShippingStepProps>) {
  // The delivery fee comes from the current checkout and is already in its currency.
  const gateway = useGateway();
  const t = useTranslations('homepage.paymentPage');

  return (
    <div className="space-y-6">
      {/* Contact Info */}
      <section>
        <h3 className="text-lg font-bold text-ecommerce-text-primary mb-4">{t('contactInfo')}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            id="fullName"
            label={t('fullName')}
            value={shipping.fullName}
            onChange={(v) => onSetShippingField('fullName', v)}
            placeholder="John Doe"
            error={errors.fullName}
            maxLength={INPUT_LIMITS.userName}
          />
          <FormField
            id="email"
            label={t('email')}
            value={shipping.email}
            onChange={(v) => onSetShippingField('email', v)}
            placeholder="john@example.com"
            type="email"
            error={errors.email}
            maxLength={INPUT_LIMITS.userEmail}
          />
          <PhoneInput
            value={shipping.phone}
            onChange={(v) => onSetShippingField('phone', v)}
            placeholder={t('phone')}
            error={!!errors.phone}
            errorText={errors.phone}
            maxLength={INPUT_LIMITS.phone}
          />
        </div>
      </section>

      <Separator className="bg-ecommerce-border" />

      {/* Delivery Address */}
      <section>
        <h3 className="text-lg font-bold text-ecommerce-text-primary mb-4">{t('deliveryAddress')}</h3>
        <div className="space-y-4">
          {/* Saved Address Selector */}
          {savedAddresses.length > 0 && (
            <div className="space-y-2 min-w-0">
              <Label className="text-sm font-medium text-ecommerce-text-secondary">{t('selectSavedAddress')}</Label>
              <Select value={selectedAddressId} onValueChange={onAddressSelect}>
                <SelectTrigger className="h-11 w-full max-w-full min-w-0 overflow-hidden rounded-xl bg-ecommerce-surface-hover border-ecommerce-border *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:flex-1 *:data-[slot=select-value]:overflow-hidden *:data-[slot=select-value]:truncate">
                  <SelectValue placeholder={t('selectSavedAddress')} />
                </SelectTrigger>
                <SelectContent className="max-w-[min(100vw-2rem,var(--radix-select-trigger-width))]">
                  <SelectItem value="new">
                    <div className="flex items-center gap-2 min-w-0">
                      <MapPin size={16} className="shrink-0" />
                      <span className="truncate">{t('useNewAddress')}</span>
                    </div>
                  </SelectItem>
                  {savedAddresses.map((addr) => (
                    <SelectItem key={addr.id} value={String(addr.id)} className="min-w-0">
                      <div className="flex items-center gap-2 min-w-0 max-w-full">
                        <MapPin size={16} className="shrink-0" />
                        <span className="truncate">
                          {addr.title} - {addr.address1}, {addr.city}
                        </span>
                        {addr.isDefault && (
                          <span className="text-xs text-ecommerce-red shrink-0">({t('defaultBadge')})</span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Address Form */}
          <AddressForm
            value={addrForm}
            onChange={onSetAddrForm}
            errors={errors}
            onClearError={(field) => {
              // Clear error when field is edited
              if (errors[field]) {
                const newErrors = { ...errors };
                delete newErrors[field];
                // This will be handled by parent
              }
            }}
            showTitle
            showIsDefault
          />

          {/* Delivery Note */}
          <div className="space-y-1.5">
            <Label htmlFor="note" className="text-sm font-medium text-ecommerce-text-secondary">
              {t('deliveryNote')}
            </Label>
            <textarea
              id="note"
              value={shipping.note || ''}
              onChange={(e) => onSetShippingField('note', e.target.value)}
              placeholder={t('deliveryNotePlaceholder')}
              rows={3}
              maxLength={INPUT_LIMITS.orderNote}
              className="w-full rounded-xl bg-ecommerce-surface-hover border border-ecommerce-border text-sm text-ecommerce-text-primary px-3 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-ecommerce-red/20 focus:border-ecommerce-red transition-colors"
            />
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-ecommerce-text-muted">{t('deliveryNoteHint')}</p>
              <p className="text-xs text-ecommerce-text-muted shrink-0">
                {(shipping.note || '').length}/{INPUT_LIMITS.orderNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Phase one supports ground delivery. Fixed collection modes are read-only. */}
      <div className="flex flex-wrap justify-between gap-2 text-sm">
        <strong>{t('standardShipping')}</strong>
        <span>{baseShippingCost > 0 ? CurrencyViewer(baseShippingCost, gateway.currency) : t('shippingIsFree')}</span>
      </div>
      {baseShippingCost > 0 && (
        <>
          <Separator className="bg-ecommerce-border" />
          <section className="space-y-3">
            <div>
              <h3 className="text-lg font-bold text-ecommerce-text-primary mb-1">
                {t('shippingFeePayment')}
              </h3>
              <p className="text-sm text-ecommerce-text-muted">
                {payShippingNow
                  ? t('shippingFeePaymentDesc', {
                      amount: CurrencyViewer(baseShippingCost, gateway.currency),
                    })
                  : t('payShippingOnDeliveryDesc')}
              </p>
            </div>

            {gateway.shippingPaymentMode === 'CustomerChoice' && <div className="space-y-3">
              <button
                type="button"
                onClick={() => onPayShippingNowChange(true)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-start ${
                  payShippingNow
                    ? 'border-ecommerce-red bg-ecommerce-red/5'
                    : 'border-ecommerce-border hover:border-ecommerce-red/50 hover:bg-ecommerce-surface-hover'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    payShippingNow ? 'bg-ecommerce-red/10' : 'bg-ecommerce-surface-hover'
                  }`}
                >
                  <Truck
                    size={20}
                    className={payShippingNow ? 'text-ecommerce-red' : 'text-ecommerce-text-secondary'}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-ecommerce-text-primary">
                    {t('payShippingNow')}
                  </p>
                  <p className="text-xs text-ecommerce-text-muted mt-0.5">
                    {t('payShippingNowDesc')}
                  </p>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    payShippingNow
                      ? 'border-ecommerce-red bg-ecommerce-red'
                      : 'border-ecommerce-border'
                  }`}
                >
                  {payShippingNow && (
                    <span className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
              </button>

              <button
                type="button"
                onClick={() => onPayShippingNowChange(false)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-start ${
                  !payShippingNow
                    ? 'border-ecommerce-red bg-ecommerce-red/5'
                    : 'border-ecommerce-border hover:border-ecommerce-red/50 hover:bg-ecommerce-surface-hover'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    !payShippingNow ? 'bg-ecommerce-red/10' : 'bg-ecommerce-surface-hover'
                  }`}
                >
                  <Package
                    size={20}
                    className={!payShippingNow ? 'text-ecommerce-red' : 'text-ecommerce-text-secondary'}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-ecommerce-text-primary">
                    {t('payShippingOnDelivery')}
                  </p>
                  <p className="text-xs text-ecommerce-text-muted mt-0.5">
                    {t('payShippingOnDeliveryDesc')}
                  </p>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    !payShippingNow
                      ? 'border-ecommerce-red bg-ecommerce-red'
                      : 'border-ecommerce-border'
                  }`}
                >
                  {!payShippingNow && (
                    <span className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
              </button>
            </div>}
          </section>
        </>
      )}

      {/* Continue Button */}
      <Button
        onClick={onContinue}
        disabled={isSaving}
        className="w-full h-12 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white rounded-xl font-semibold text-sm gap-2 transition-all hover:scale-[1.01] active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {isSaving ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            {t('saving')}
          </>
        ) : (
          <>
            {t('step2')}
            {isRTL ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </>
        )}
      </Button>
    </div>
  );
}
