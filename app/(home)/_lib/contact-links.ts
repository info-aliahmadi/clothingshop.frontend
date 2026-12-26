/** Normalize a local/Iranian phone to international digits (no +). */
export function toInternationalPhoneDigits(
  phone: string,
  defaultCountryCode = '98',
): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith(defaultCountryCode)) return digits;
  if (digits.startsWith('0')) return `${defaultCountryCode}${digits.slice(1)}`;
  return `${defaultCountryCode}${digits}`;
}

export function getWhatsAppChatUrl(phone: string, message?: string): string {
  const intl = toInternationalPhoneDigits(phone);
  const base = `https://wa.me/${intl}`;
  if (!message?.trim()) return base;
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}

export function getBaleChatUrl(baleUsername: string): string {
  return `https://ble.ir/${baleUsername.replace(/^@/, '').trim()}`;
}

export function getTelegramChatUrl(
  phone: string,
  telegramUsername?: string | null,
): string {
  const username = telegramUsername?.replace(/^@/, '').trim();
  if (username) return `https://t.me/${username}`;
  const intl = toInternationalPhoneDigits(phone);
  return `https://t.me/+${intl}`;
}
