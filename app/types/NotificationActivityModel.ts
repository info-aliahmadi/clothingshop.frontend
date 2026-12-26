export default interface NotificationActivityModel {
  id: number;
  createdOnUtc: string;
  audience: string;
  eventType: string;
  title: string;
  message: string;
  userId?: number | null;
  userName?: string | null;
  actorUserId?: number | null;
  relatedEntityType?: string | null;
  relatedEntityId?: number | null;
  emailSent: boolean;
  smsSent: boolean;
}
