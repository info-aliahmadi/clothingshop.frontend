export interface ContactMessagePayload {
  name: string;
  family: string;
  email: string;
  knowing?: string;
  subject: string;
  content: string;
}

export interface UserRequestMessagePayload {
  knowing?: string;
  subject: string;
  content: string;
}

export interface MessageAttachmentFile {
  id: number;
  fileName: string;
  directory: string;
  extension: string;
  size: number;
  thumbnail?: string | null;
  fullPath?: string;
  thumbnailFullPath?: string | null;
}

export interface UserMessageItem {
  id: number;
  subject: string;
  content: string;
  registerDate?: string;
  messageType?: number;
  fromUserId?: number;
  fromUser?: {
    id?: number;
    name?: string;
    userName?: string;
    avatar?: string;
  };
  toUser?: {
    toUserId?: number;
    isRead?: boolean;
    isPin?: boolean;
  };
  haveAttachment?: boolean;
  attachments?: number[];
  /** UI helper: inbox = received, sent = ticket/outbox */
  direction?: 'inbox' | 'sent';
}

/** @deprecated use UserMessageItem */
export type SentMessageItem = UserMessageItem;
