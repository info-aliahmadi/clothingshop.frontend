/**
 * Backend SharedResource keys that may appear as Result.message when
 * localization is missing or culture falls back to the key name.
 */
const API_MESSAGE_KEYS = [
  'GiftCardAlreadyRedeemed',
  'GiftCardCodeInvalid',
  'GiftCardNotFound',
  'GiftCardDisabled',
  'GiftCardExpired',
  'GiftCardRedeemed',
  'GiftCardAmountOutOfRange',
  'GiftCardPurchaseNotFound',
  'CreditTopUpNotFound',
  'CreditTopUpAmountOutOfRange',
  'StoreCreditInsufficient',
  'StoreCreditNotAllowedWithCod',
  'StoreCreditAmountInvalid',
] as const;

type ApiMessageKey = (typeof API_MESSAGE_KEYS)[number];

function isApiMessageKey(value: string): value is ApiMessageKey {
  return (API_MESSAGE_KEYS as readonly string[]).includes(value);
}

/**
 * Prefer a localized toast string when the API returns a SharedResource key
 * (or already-localized text). Falls back to `fallback` when message is empty.
 */
export function resolveApiMessage(
  message: string | null | undefined,
  tApi: (key: string) => string,
  fallback: string,
): string {
  const trimmed = message?.trim();
  if (!trimmed) return fallback;
  if (isApiMessageKey(trimmed)) {
    try {
      return tApi(trimmed);
    } catch {
      return fallback;
    }
  }
  return trimmed;
}
