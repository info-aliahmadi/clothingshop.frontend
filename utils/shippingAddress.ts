export type ShippingAddressSource = {
  address?: {
    countryName?: string | null;
    stateProvinceName?: string | null;
    city?: string | null;
    address1?: string | null;
    zipPostalCode?: string | null;
    phoneNumber?: string | null;
  } | null;
  addressSnapshot?: string | null;
  recipientName?: string | null;
  recipientPhone?: string | null;
  deliveryNote?: string | null;
};

export type ShippingAddressLines = {
  location: string;
  zip: string;
  deliverTo: string;
  phone: string;
  note: string;
};

export function shippingAddressLines(
  order: ShippingAddressSource,
): ShippingAddressLines {
  const location = [
    order.address?.countryName,
    order.address?.stateProvinceName,
    order.address?.city,
    order.address?.address1,
  ]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(', ');

  return {
    location: location || order.addressSnapshot?.trim() || '',
    zip: order.address?.zipPostalCode?.trim() || '',
    deliverTo: order.recipientName?.trim() || '',
    phone: (order.recipientPhone || order.address?.phoneNumber || '').trim(),
    note: order.deliveryNote?.trim() || '',
  };
}
