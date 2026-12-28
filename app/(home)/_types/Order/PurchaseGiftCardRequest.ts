import FundingRequest from './FundingRequest';

export default interface PurchaseGiftCardRequest extends FundingRequest {
  recipientEmail?: string | null;
  recipientMessage?: string | null;
}
