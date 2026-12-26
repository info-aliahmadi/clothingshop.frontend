import CONFIG from '@root/config';
import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import GridDataBound from '@root/app/types/GridDataBound';
import {
  ContactMessagePayload,
  MessageAttachmentFile,
  UserMessageItem,
  UserRequestMessagePayload,
} from '../_types/ContactMessagePayload';

export default class ContactService {
  config?: RequestInit;
  baseUrl: string;

  constructor(jwt?: string) {
    this.config = jwt
      ? Fetch.SetDefaultHeader(jwt)
      : Fetch.SetDefaultHeader();
    this.baseUrl = CONFIG.API_BASEPATH ?? '';
  }

  /** Anonymous / visitor contact form */
  sendContactMessage = async (
    message: ContactMessagePayload,
  ): Promise<Result<{id: number}>> => {
    return Fetch.Post<Result<{id: number}>>(
      `${this.baseUrl}/Crm/SendContactMessage`,
      {
        ...message,
        isDraft: false,
        isDeleted: false,
        toUsers: [],
        toUserIds: [],
        attachments: [],
      },
      this.config,
    );
  };

  /** Authenticated user support ticket */
  sendMyRequestMessage = async (
    message: UserRequestMessagePayload,
  ): Promise<Result<{id: number}>> => {
    return Fetch.Post<Result<{id: number}>>(
      `${this.baseUrl}/Crm/SendMyRequestMessage`,
      message,
      this.config,
    );
  };

  /** Messages the user sent (tickets) */
  getMySentMessages = async (
    searchParams: GridDataBound = {pageIndex: 0, pageSize: 20, addFilter: (id, value, operation, type) => {}},
  ): Promise<Result<PaginatedList<UserMessageItem>>> => {
    return Fetch.Post<Result<PaginatedList<UserMessageItem>>>(
      `${this.baseUrl}/Crm/GetMySentMessages`,
      searchParams,
      this.config,
    );
  };

  /** Messages sent to the user (e.g. staff replies) */
  getMyInboxMessages = async (
    searchParams: GridDataBound = {pageIndex: 0, pageSize: 20, addFilter: (id, value, operation, type) => {}},
  ): Promise<Result<PaginatedList<UserMessageItem>>> => {
    return Fetch.Post<Result<PaginatedList<UserMessageItem>>>(
      `${this.baseUrl}/Crm/GetMyInboxMessages`,
      searchParams,
      this.config,
    );
  };

  getMyUnreadMessageCount = async (): Promise<Result<number>> => {
    return Fetch.Get<Result<number>>(
      `${this.baseUrl}/Crm/GetMyUnreadMessageCount`,
      this.config,
    );
  };

  readMyMessage = async (messageId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({messageId: messageId.toString()});
    return Fetch.Get<Result<null>>(
      `${this.baseUrl}/Crm/ReadMyMessage?${params.toString()}`,
      this.config,
    );
  };

  getMyMessageById = async (
    messageId: number,
  ): Promise<Result<UserMessageItem>> => {
    const params = new URLSearchParams({messageId: messageId.toString()});
    return Fetch.Get<Result<UserMessageItem>>(
      `${this.baseUrl}/Crm/GetMyMessageById?${params.toString()}`,
      this.config,
    );
  };

  /** Attachment file info for a message the current user can access */
  getMyMessageAttachments = async (
    messageId: number,
  ): Promise<Result<MessageAttachmentFile[]>> => {
    const params = new URLSearchParams({messageId: messageId.toString()});
    return Fetch.Get<Result<MessageAttachmentFile[]>>(
      `${this.baseUrl}/Crm/GetMyMessageAttachments?${params.toString()}`,
      this.config,
    );
  };
}
