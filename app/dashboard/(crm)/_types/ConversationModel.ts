import AuthorModel from '../../(cms)/_types/Article/AuthorModel';
import {MessageType} from './MessageModel';

export interface ConversationModel {
  userId: number;
  user?: AuthorModel | null;
  lastMessagePreview?: string | null;
  lastMessageDate?: string | Date | null;
  lastMessageDirection?: 'inbox' | 'sent' | string | null;
  unreadCount: number;
}

export interface ConversationMessageModel {
  id: number;
  messageType: MessageType;
  subject: string;
  content: string;
  registerDate?: string | Date;
  fromUserId?: number | null;
  fromUser?: AuthorModel | null;
  direction: 'inbox' | 'sent' | string;
  isRead: boolean;
  haveAttachment?: boolean;
  attachments?: number[];
}

export interface ConversationDetailModel {
  conversation: ConversationModel;
  messages: ConversationMessageModel[];
}
