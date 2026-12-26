/**
 * Represents an order.
 */
export default interface UserOrderStatisticsModel {
  /**
   * The ID of the order.
   */
  ordersCount: number;

  /**
   * The ID of the user who placed the order.
   */
  ordersTotalAmount: number;

  /**
   * The user name of the user who placed the order.
   */
  reviewsCount: number;

}