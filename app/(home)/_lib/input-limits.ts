/**
 * Storefront input length limits — keep in sync with
 * Hydra.Kernel.Constants.InputLengthLimits on the backend.
 */
export const INPUT_LIMITS = {
  /** Newsletter subscribe email (Crm.Subscribe.Email) */
  subscribeEmail: 100,
  /** Contact / message email (Crm.Message.Email) */
  messageEmail: 200,
  /** Auth / profile email (Auth.User.Email) */
  userEmail: 256,
  /** Contact first name (before merge into Message.Name) */
  contactName: 49,
  /** Contact family name */
  contactFamily: 50,
  /** Combined Message.Name after "name family" merge */
  messageName: 100,
  messageSubject: 250,
  messageContent: 4000,
  messageKnowing: 100,
  reviewText: 300,
  reviewReply: 300,
  userName: 50,
  password: 100,
  phone: 20,
  search: 100,
  addressTitle: 80,
  addressLine: 300,
  addressCity: 70,
  addressCounty: 70,
  addressZip: 30,
  orderNote: 300,
  /** Discount.CouponCode */
  couponCode: 100,
} as const;

export type InputLimitKey = keyof typeof INPUT_LIMITS;
