import MyOrderService from '@(home)/_services/MyOrderService';
import CONFIG from '@root/config';

// Both providers confirm funding through the same authenticated endpoints. Only the server issues value.
export function fundingFailure(kind: string | null) {
  if (kind === 'giftCard') return '/gift-cards?result=failed';
  if (kind === 'creditTopUp') return '/wallet?result=failed';
  return '/checkout?paymentResult=failed';
}

export async function confirmFunding(service: MyOrderService, kind: string, authority: string, status: string) {
  try {
    if (kind === 'giftCard') {
      const result = await service.confirmGiftCardPurchase({authority, status});
      if (result.succeeded && result.data?.succeeded && result.data.giftCard)
        return '/gift-cards?result=success&giftCardId=' + result.data.giftCard.id;
      return fundingFailure(kind) + '&message=' + encodeURIComponent(result.message || '');
    }
    if (kind === 'creditTopUp') {
      const result = await service.confirmCreditTopUp({authority, status});
      if (result.succeeded && result.data?.succeeded) {
        const data = result.data;
        return '/wallet?' + new URLSearchParams({
          result: 'success', topUpId: String(data.topUpId), amount: String(data.amount),
          currency: String(data.currencyType), balance: String(data.availableBalance), tracking: data.paymentTrackingCode ?? '',
        });
      }
      return fundingFailure(kind) + '&message=' + encodeURIComponent(result.message || '');
    }
    return fundingFailure(kind);
  } finally {
    try { sessionStorage.removeItem(CONFIG.PENDING_PAYMENT_KIND_KEY); } catch { /* Storage may be disabled. */ }
  }
}
