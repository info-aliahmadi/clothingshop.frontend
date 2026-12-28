import PaymentProvider from '@root/app/types/enums/PaymentProvider';
import AddressModel from "@root/app/dashboard/(ecommerce)/_types/Common/AddressModel";
import PaymentMethod from "@root/app/types/enums/PaymentMethod";

export type CheckoutStep = 1 | 2 | 3 | 4;

export interface ShippingForm {
  fullName: string;
  email: string;
  phone: string;
  address: AddressModel;
  addressId?: number;
  note?: string;
}

export interface PaymentForm {
  method: PaymentMethod | null;
  provider: PaymentProvider | null;
}
