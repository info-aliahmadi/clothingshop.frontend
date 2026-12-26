/**
 * Represents an order.
 */
export default interface PreparePaymentModel {
  /**
   * The ID of the order.
   */
  paymentId: number;

  /**
   * The ID of the user who placed the order.
   */
  orderId: number;

  /**
   * The user name of the user who placed the order.
   */
  transactionTrackingCode: string;
  /**
   * The user name of the user who placed the order.
   */
  redirectUrl: string;

}