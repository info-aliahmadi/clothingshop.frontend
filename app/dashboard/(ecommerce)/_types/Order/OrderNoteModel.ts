export default interface OrderNoteModel {
  id: number;
  note: string;
  userId: number;
  orderId: number;
  isRead: boolean;
  displayToCustomer: boolean;
  createdOnUtc: Date;
}
