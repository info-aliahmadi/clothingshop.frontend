/**
 * Represents an order.
 */
export default interface ConfirmOrderRequest {
  /**
   * AuthorityID
   */
  authority: string;

  /**
   * status of payment
   */
  status: string ;

}