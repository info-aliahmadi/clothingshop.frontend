import type {CheckoutGateway} from '../checkout/gateway';
import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import CONFIG from '@root/config';
import AddressModel from '@root/app/dashboard/(ecommerce)/_types/Common/AddressModel';
import OrderModel from '@root/app/dashboard/(ecommerce)/_types/Order/OrderModel';
import OrderItemModel from '@root/app/dashboard/(ecommerce)/_types/Order/OrderItemModel';
import PaymentModel, { PaymentViewModel } from '@root/app/(home)/_types/Order/PaymentModel';
import AddToCartRequest from '@root/app/(home)/_types/Order/AddToCartRequest';
import AddToWishlistRequest from '@root/app/(home)/_types/Order/AddToWishlistRequest';
import RemoveFromCartRequest from '@root/app/(home)/_types/Order/RemoveFromCartRequest';
import RemoveFromWishlistRequest from '@root/app/(home)/_types/Order/RemoveFromWishlistRequest';
import UpdateQuantityRequest from '@root/app/(home)/_types/Order/UpdateQuantityRequest';
import CreateOrderRequest from '@root/app/(home)/_types/Order/CreateOrderRequest';
import CartItem from '../_types/Order/CartItem';
import ProductInventoryStockModel from '../_types/Product/ProductInventoryStockModel';
import DiscountDisplayModel from '../_types/Order/DiscountDisplayModel';
import { DiscountType } from '@root/app/types/enums/DiscountType';
import GetDiscountRequest from '../_types/Order/GetDiscountRequest';
import PreparePaymentModel from '@root/app/(home)/_types/Order/PreparePaymentModel';
import ConfirmOrderRequest from '../_types/Order/ConfirmOrderRequest';
import VerifyPaymentResultModel from '../_types/Order/VerifyPaymentResultModel';
import UserOrderStatisticsModel from '../_types/Order/UserOrderStatisticsModel';
import StoreCreditAccountModel from '../_types/Order/StoreCreditAccountModel';
import StoreCreditTransactionModel from '../_types/Order/StoreCreditTransactionModel';
import CreditTopUpModel from '../_types/Order/CreditTopUpModel';
import FundingRequest from '../_types/Order/FundingRequest';
import PurchaseGiftCardRequest from '../_types/Order/PurchaseGiftCardRequest';
import PrepareGiftCardPaymentModel from '../_types/Order/PrepareGiftCardPaymentModel';
import VerifyGiftCardPurchaseModel from '../_types/Order/VerifyGiftCardPurchaseModel';
import GiftCardModel from '../_types/Order/GiftCardModel';
import GiftCardPurchaseModel from '../_types/Order/GiftCardPurchaseModel';
import OrderReturnRequestModel, {
  CreateOrderReturnRequest,
} from '../_types/Order/OrderReturnRequestModel';
import CreditWithdrawalRequestModel, {
  CreateCreditWithdrawalRequest,
} from '../_types/Order/CreditWithdrawalRequestModel';

export default class MyOrderService {
  config?: RequestInit;
  constructor(jwt: string) {
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  // Fetch current checkout terms on entry because the provider can change between visits.
  getCheckoutGateway = () =>
    Fetch.Get<Result<CheckoutGateway>>(CONFIG.API_BASEPATH + '/Order/CheckoutGateway',
      {...this.config, cache: 'no-store'});

  getUserAddresses = async (): Promise<Result<AddressModel[]>> => {
    return Fetch.Get<Result<AddressModel[]>>(CONFIG.API_BASEPATH + `/Common/GetUserAddresses`, this.config);
  };

  // ========================= SHOPPING CART & WISHLIST =========================

  getMyCartItems = async (): Promise<Result<CartItem[]>> => {
    return Fetch.Get<Result<CartItem[]>>(CONFIG.API_BASEPATH + `/Order/GetMyCartItems`, this.config);
  };

  getMyWishlistItems = async (): Promise<Result<CartItem[]>> => {
    return Fetch.Get<Result<CartItem[]>>(CONFIG.API_BASEPATH + `/Order/GetMyWishlistItems`, this.config);
  };

  getAllMyShoppingItems = async (): Promise<Result<CartItem[]>> => {
    return Fetch.Get<Result<CartItem[]>>(CONFIG.API_BASEPATH + `/Order/GetAllMyShoppingItems`, this.config);
  };

  addToCart = async (request: AddToCartRequest): Promise<Result<CartItem>> => {
    return Fetch.Post<Result<CartItem>>(CONFIG.API_BASEPATH + `/Order/AddToCart`, request, this.config);
  };

  addToWishlist = async (request: AddToWishlistRequest): Promise<Result<CartItem>> => {
    return Fetch.Post<Result<CartItem>>(CONFIG.API_BASEPATH + `/Order/AddToWishlist`, request, this.config);
  };

  removeFromCart = async (request: RemoveFromCartRequest): Promise<Result<void>> => {
    return Fetch.Post<Result<void>>(CONFIG.API_BASEPATH + `/Order/RemoveFromCart`, request, this.config);
  };

  removeFromWishlist = async (request: RemoveFromWishlistRequest): Promise<Result<void>> => {
    return Fetch.Post<Result<void>>(CONFIG.API_BASEPATH + `/Order/RemoveFromWishlist`, request, this.config);
  };

  clearCart = async (): Promise<Result<void>> => {
    return Fetch.Post<Result<void>>(CONFIG.API_BASEPATH + `/Order/ClearCart`, {}, this.config);
  };

  clearWishlist = async (): Promise<Result<void>> => {
    return Fetch.Post<Result<void>>(CONFIG.API_BASEPATH + `/Order/ClearWishlist`, {}, this.config);
  };

  updateCartItemQuantity = async (request: UpdateQuantityRequest): Promise<Result<CartItem>> => {
    return Fetch.Post<Result<CartItem>>(CONFIG.API_BASEPATH + `/Order/UpdateCartItemQuantity`, request, this.config);
  };

  async GetProductStockByIds(productVariableIds: number[]): Promise<Result<ProductInventoryStockModel[]>> {
    let productVariableIdsString = productVariableIds.join(',');
    const params = new URLSearchParams({ productVariableIds: productVariableIdsString });
    let result = await Fetch.Get<Result<ProductInventoryStockModel[]>>(CONFIG.API_BASEPATH + `/Product/GetProductStockByIds?${params.toString()}`, this.config);
    return result;
  }

  // ========================= ORDERS =========================

  getMyOrders = async (
    pageIndex = 1,
    pageSize = 10,
  ): Promise<Result<PaginatedList<OrderModel>>> => {
    const params = new URLSearchParams({
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    });
    return Fetch.Get<Result<PaginatedList<OrderModel>>>(
      CONFIG.API_BASEPATH + `/Order/GetMyOrders?${params.toString()}`,
      this.config,
    );
  };

  getMyOrderById = async (orderId: number): Promise<Result<OrderModel>> => {
    const params = new URLSearchParams({ orderId: orderId.toString() });
    return Fetch.Get<Result<OrderModel>>(CONFIG.API_BASEPATH + `/Order/GetMyOrderById?${params.toString()}`, this.config);
  };

  getMyOrderItems = async (orderId: number): Promise<Result<OrderItemModel[]>> => {
    const params = new URLSearchParams({ orderId: orderId.toString() });
    return Fetch.Get<Result<OrderItemModel[]>>(CONFIG.API_BASEPATH + `/Order/GetMyOrderItems?${params.toString()}`, this.config);
  };

  getMyStatistics = async (): Promise<Result<UserOrderStatisticsModel>> => {
    return Fetch.Get<Result<UserOrderStatisticsModel>>(CONFIG.API_BASEPATH + `/Order/GetMyStatistics`, this.config);
  };

  createOrder = async (request: CreateOrderRequest): Promise<Result<PreparePaymentModel>> => {
    return Fetch.Post<Result<PreparePaymentModel>>(CONFIG.API_BASEPATH + `/Order/CreateOrder`, request, this.config);
  };

  confirmOrder = async (request: ConfirmOrderRequest): Promise<Result<VerifyPaymentResultModel>> => {
    return Fetch.Post<Result<VerifyPaymentResultModel>>(CONFIG.API_BASEPATH + `/Order/ConfirmOrder`, request, this.config);
  };

  cancelMyOrder = async (orderId: number): Promise<Result<void>> => {
    return Fetch.Post<Result<void>>(CONFIG.API_BASEPATH + `/Order/CancelMyOrder`, { orderId: orderId }, this.config);
  };

  retryPayment = async (orderId: number): Promise<Result<PreparePaymentModel>> => {
    return Fetch.Post<Result<PreparePaymentModel>>(CONFIG.API_BASEPATH + `/Order/RetryPayment`, { orderId: orderId } , this.config);
  };
  // ========================= DISCOUNT =========================

  getDiscount = async (discountRequest: GetDiscountRequest): Promise<Result<DiscountDisplayModel>> => {
    return Fetch.Post<Result<DiscountDisplayModel>>(CONFIG.API_BASEPATH + `/Common/GetDiscount`, discountRequest, this.config);
  };

  calculateDiscount = (discount: DiscountDisplayModel, cartItems: CartItem[]): number => {
    if (!discount || !cartItems || cartItems.length === 0) return 0;
    
    const eligibleItems = this.getEligibleCartItems(discount, cartItems);
    if (eligibleItems.length === 0) return 0;

    const eligibleSubtotal = eligibleItems.reduce((sum, item) => {
      return sum + (item.variant.sellPrice * item.quantity);
    }, 0);

    if (eligibleSubtotal <= 0) return 0;

    let discountAmount: number;

    if (discount.usePercentage) {
      discountAmount = eligibleSubtotal /100 * discount.discountPercentage;
    } else {
      discountAmount = Math.min(discount.discountAmount, eligibleSubtotal);
    }

    if (discount.maximumDiscountAmount != null && discount.maximumDiscountAmount > 0) {
      discountAmount = Math.min(discountAmount, discount.maximumDiscountAmount);
    }

    return Math.round(discountAmount * 100) / 100;
  };

  private getEligibleCartItems = (discount: DiscountDisplayModel, cartItems: CartItem[]): CartItem[] => {
    switch (discount.discountTypeId) {
      case DiscountType.AssignedToCouponCode:
      case DiscountType.AssignedToOrderTotal:
        return cartItems;
      case DiscountType.AssignedToProducts:
        if (!discount.productIds || discount.productIds.length === 0) return [];
        return cartItems.filter(item => discount.productIds.includes(item.variant.productId));
      case DiscountType.AssignedToCategories:
        if (!discount.categoryIds || discount.categoryIds.length === 0) return [];
        return cartItems.filter(item =>
          item.categories.some(cat => discount.categoryIds.includes(cat.id))
        );
      case DiscountType.AssignedToManufacturers: 
      return cartItems.filter(item =>
          item.manufacturers.some(man => discount.manufacturerIds.includes(man.id))
        );
      default:
        return [];
    }
  };

  // ========================= PAYMENTS =========================



  getMyPayments = async (): Promise<Result<PaginatedList<PaymentModel>>> => {
    return Fetch.Get<Result<PaginatedList<PaymentModel>>>(CONFIG.API_BASEPATH + `/Order/GetMyPayments`, this.config);
  };

  getMyPaymentById = async (paymentId: number): Promise<Result<PaymentViewModel>> => {
    const params = new URLSearchParams({ paymentId: paymentId.toString() });
    return Fetch.Get<Result<PaymentViewModel>>(CONFIG.API_BASEPATH + `/Order/GetMyPaymentById?${params.toString()}`, this.config);
  };

  downloadInvoice = async (orderId: number): Promise<void> => {
    const params = new URLSearchParams({ orderId: orderId.toString() });
    return Fetch.GetFile(
      CONFIG.API_BASEPATH + `/Order/DownloadInvoice?${params.toString()}`,
      this.config,
      `invoice-${orderId}.pdf`,
    );
  };

  // ========================= CREDIT WALLET =========================

  getStoreCreditBalance = async (): Promise<Result<StoreCreditAccountModel>> => {
    return Fetch.Get<Result<StoreCreditAccountModel>>(
      CONFIG.API_BASEPATH + `/Credit/GetBalance`,
      this.config,
    );
  };

  getStoreCreditTransactions = async (
    pageIndex = 1,
    pageSize = 10,
  ): Promise<Result<PaginatedList<StoreCreditTransactionModel>>> => {
    const params = new URLSearchParams({
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    });
    return Fetch.Get<Result<PaginatedList<StoreCreditTransactionModel>>>(
      CONFIG.API_BASEPATH + `/Credit/GetTransactions?${params.toString()}`,
      this.config,
    );
  };

  getCreditTopUps = async (take = 50): Promise<Result<CreditTopUpModel[]>> => {
    const params = new URLSearchParams({take: String(take)});
    return Fetch.Get<Result<CreditTopUpModel[]>>(
      CONFIG.API_BASEPATH + `/Credit/GetTopUps?${params.toString()}`,
      this.config,
    );
  };

  getCreditTopUpById = async (
    topUpId: number,
  ): Promise<Result<CreditTopUpModel>> => {
    const params = new URLSearchParams({topUpId: String(topUpId)});
    return Fetch.Get<Result<CreditTopUpModel>>(
      CONFIG.API_BASEPATH + `/Credit/GetTopUpById?${params.toString()}`,
      this.config,
    );
  };

  createCreditTopUp = async (request: FundingRequest): Promise<
    Result<{topUpId: number; redirectUrl?: string | null; amount: number}>
  > => {
    return Fetch.Post(
      CONFIG.API_BASEPATH + `/Credit/CreateTopUp`,
      request,
      this.config,
    );
  };

  confirmCreditTopUp = async (request: {
    authority: string;
    status?: string | null;
  }): Promise<
    Result<{
      topUpId: number;
      currencyType: number;
      succeeded: boolean;
      amount: number;
      availableBalance: number;
      paymentTrackingCode?: string | null;
    }>
  > => {
    return Fetch.Post(
      CONFIG.API_BASEPATH + `/Credit/ConfirmTopUp`,
      request,
      this.config,
    );
  };

  redeemGiftCard = async (
    code: string,
  ): Promise<Result<StoreCreditAccountModel>> => {
    return Fetch.Post<Result<StoreCreditAccountModel>>(
      CONFIG.API_BASEPATH + `/Credit/RedeemGiftCard`,
      {code},
      this.config,
    );
  };

  createWithdrawalRequest = async (
    request: CreateCreditWithdrawalRequest,
  ): Promise<Result<CreditWithdrawalRequestModel>> => {
    return Fetch.Post<Result<CreditWithdrawalRequestModel>>(
      CONFIG.API_BASEPATH + `/Credit/CreateWithdrawalRequest`,
      request,
      this.config,
    );
  };

  getMyWithdrawals = async (
    take = 50,
  ): Promise<Result<CreditWithdrawalRequestModel[]>> => {
    const params = new URLSearchParams({take: String(take)});
    return Fetch.Get<Result<CreditWithdrawalRequestModel[]>>(
      CONFIG.API_BASEPATH + `/Credit/GetMyWithdrawals?${params.toString()}`,
      this.config,
    );
  };

  // ========================= ORDER RETURNS =========================

  createReturnRequest = async (
    request: CreateOrderReturnRequest,
  ): Promise<Result<OrderReturnRequestModel>> => {
    return Fetch.Post<Result<OrderReturnRequestModel>>(
      CONFIG.API_BASEPATH + `/Order/CreateReturnRequest`,
      request,
      this.config,
    );
  };

  getMyReturnRequests = async (
    take = 50,
  ): Promise<Result<OrderReturnRequestModel[]>> => {
    const params = new URLSearchParams({take: String(take)});
    return Fetch.Get<Result<OrderReturnRequestModel[]>>(
      CONFIG.API_BASEPATH + `/Order/GetMyReturnRequests?${params.toString()}`,
      this.config,
    );
  };

  // ========================= GIFT CARDS =========================

  purchaseGiftCard = async (
    request: PurchaseGiftCardRequest,
  ): Promise<Result<PrepareGiftCardPaymentModel>> => {
    return Fetch.Post<Result<PrepareGiftCardPaymentModel>>(
      CONFIG.API_BASEPATH + `/GiftCard/Purchase`,
      request,
      this.config,
    );
  };

  confirmGiftCardPurchase = async (request: {
    authority: string;
    status?: string | null;
  }): Promise<Result<VerifyGiftCardPurchaseModel>> => {
    return Fetch.Post<Result<VerifyGiftCardPurchaseModel>>(
      CONFIG.API_BASEPATH + `/GiftCard/ConfirmPurchase`,
      request,
      this.config,
    );
  };

  getMyGiftCardById = async (
    giftCardId: number,
  ): Promise<Result<GiftCardModel>> => {
    const params = new URLSearchParams({giftCardId: String(giftCardId)});
    return Fetch.Get<Result<GiftCardModel>>(
      CONFIG.API_BASEPATH + `/GiftCard/GetMyPurchasedById?${params.toString()}`,
      this.config,
    );
  };

  getMyGiftCards = async (take = 50): Promise<Result<GiftCardModel[]>> => {
    const params = new URLSearchParams({take: String(take)});
    return Fetch.Get<Result<GiftCardModel[]>>(
      CONFIG.API_BASEPATH + `/GiftCard/GetMyList?${params.toString()}`,
      this.config,
    );
  };

  getMyGiftCardPurchases = async (
    pageIndex = 1,
    pageSize = 10,
  ): Promise<Result<PaginatedList<GiftCardPurchaseModel>>> => {
    const params = new URLSearchParams({
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    });
    return Fetch.Get<Result<PaginatedList<GiftCardPurchaseModel>>>(
      CONFIG.API_BASEPATH + `/GiftCard/GetMyPurchases?${params.toString()}`,
      this.config,
    );
  };

  getMyGiftCardPurchaseById = async (
    purchaseId: number,
  ): Promise<Result<GiftCardPurchaseModel>> => {
    const params = new URLSearchParams({purchaseId: String(purchaseId)});
    return Fetch.Get<Result<GiftCardPurchaseModel>>(
      CONFIG.API_BASEPATH +
        `/GiftCard/GetMyPurchaseById?${params.toString()}`,
      this.config,
    );
  };

  getMyActiveGiftCardCount = async (): Promise<Result<number>> => {
    return Fetch.Get<Result<number>>(
      CONFIG.API_BASEPATH + `/GiftCard/GetMyActiveCount`,
      this.config,
    );
  };
}
