import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import CONFIG from '@root/config';
import {
  InstagramCommentHideModel,
  InstagramCommentModel,
  InstagramCommentReplyModel,
  InstagramCommentRuleModel,
  InstagramCommentRuleUpsertModel,
  InstagramConnectionModel,
  InstagramConversationDetailModel,
  InstagramConversationModel,
  InstagramCreatePublishModel,
  InstagramInsightsDashboardModel,
  InstagramMediaJobModel,
  InstagramMessageModel,
  InstagramOAuthStartModel,
  InstagramProductShareDraftModel,
  InstagramRemoteMediaModel,
  InstagramReplyModel,
  InstagramRescheduleModel,
  InstagramShareProductModel,
} from '../_types/InstagramModels';

const BASE = CONFIG.API_BASEPATH + '/Socials/Instagram';

export default class InstagramService {
  config?: RequestInit;

  constructor(jwt: string) {
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  getConnection = async (): Promise<Result<InstagramConnectionModel>> => {
    return Fetch.Get<Result<InstagramConnectionModel>>(
      BASE + '/GetConnection',
      this.config,
    );
  };

  startOAuth = async (): Promise<Result<InstagramOAuthStartModel>> => {
    return Fetch.Get<Result<InstagramOAuthStartModel>>(
      BASE + '/OAuth/Start',
      this.config,
    );
  };

  disconnect = async (): Promise<Result<null>> => {
    return Fetch.Post<Result<null>>(BASE + '/Disconnect', {}, this.config);
  };

  getConversations = async (): Promise<
    Result<InstagramConversationModel[]>
  > => {
    return Fetch.Get<Result<InstagramConversationModel[]>>(
      BASE + '/GetConversations',
      this.config,
    );
  };

  getConversationDetail = async (
    conversationId: number,
  ): Promise<Result<InstagramConversationDetailModel>> => {
    const params = new URLSearchParams({
      conversationId: conversationId.toString(),
    });
    return Fetch.Get<Result<InstagramConversationDetailModel>>(
      BASE + `/GetConversationDetail?${params.toString()}`,
      this.config,
    );
  };

  readConversation = async (conversationId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({
      conversationId: conversationId.toString(),
    });
    return Fetch.Get<Result<null>>(
      BASE + `/ReadConversation?${params.toString()}`,
      this.config,
    );
  };

  getUnreadCount = async (): Promise<Result<number>> => {
    return Fetch.Get<Result<number>>(BASE + '/GetUnreadCount', this.config);
  };

  reply = async (
    model: InstagramReplyModel,
  ): Promise<Result<InstagramMessageModel>> => {
    return Fetch.Post<Result<InstagramMessageModel>>(
      BASE + '/Reply',
      model,
      this.config,
    );
  };

  createPublishJob = async (
    model: InstagramCreatePublishModel,
  ): Promise<Result<InstagramMediaJobModel>> => {
    return Fetch.Post<Result<InstagramMediaJobModel>>(
      BASE + '/CreatePublishJob',
      model,
      this.config,
    );
  };

  getPublishJobs = async (
    status?: string,
  ): Promise<Result<InstagramMediaJobModel[]>> => {
    const params = status
      ? `?${new URLSearchParams({status}).toString()}`
      : '';
    return Fetch.Get<Result<InstagramMediaJobModel[]>>(
      BASE + '/GetPublishJobs' + params,
      this.config,
    );
  };

  cancelPublishJob = async (jobId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({jobId: jobId.toString()});
    return Fetch.Post<Result<null>>(
      BASE + `/CancelPublishJob?${params.toString()}`,
      {},
      this.config,
    );
  };

  reschedulePublishJob = async (
    model: InstagramRescheduleModel,
  ): Promise<Result<InstagramMediaJobModel>> => {
    return Fetch.Post<Result<InstagramMediaJobModel>>(
      BASE + '/ReschedulePublishJob',
      model,
      this.config,
    );
  };

  getRemoteMedia = async (
    limit = 25,
  ): Promise<Result<InstagramRemoteMediaModel[]>> => {
    const params = new URLSearchParams({limit: limit.toString()});
    return Fetch.Get<Result<InstagramRemoteMediaModel[]>>(
      BASE + `/GetRemoteMedia?${params.toString()}`,
      this.config,
    );
  };

  getComments = async (
    mediaId?: string,
    take = 50,
  ): Promise<Result<InstagramCommentModel[]>> => {
    const params = new URLSearchParams({take: take.toString()});
    if (mediaId) params.set('mediaId', mediaId);
    return Fetch.Get<Result<InstagramCommentModel[]>>(
      BASE + `/GetComments?${params.toString()}`,
      this.config,
    );
  };

  syncComments = async (): Promise<Result<null>> => {
    return Fetch.Post<Result<null>>(BASE + '/SyncComments', {}, this.config);
  };

  replyToComment = async (
    model: InstagramCommentReplyModel,
  ): Promise<Result<null>> => {
    return Fetch.Post<Result<null>>(BASE + '/ReplyToComment', model, this.config);
  };

  privateReplyToComment = async (
    model: InstagramCommentReplyModel,
  ): Promise<Result<null>> => {
    return Fetch.Post<Result<null>>(
      BASE + '/PrivateReplyToComment',
      model,
      this.config,
    );
  };

  hideComment = async (
    model: InstagramCommentHideModel,
  ): Promise<Result<null>> => {
    return Fetch.Post<Result<null>>(BASE + '/HideComment', model, this.config);
  };

  deleteComment = async (externalCommentId: string): Promise<Result<null>> => {
    const params = new URLSearchParams({externalCommentId});
    return Fetch.Post<Result<null>>(
      BASE + `/DeleteComment?${params.toString()}`,
      {},
      this.config,
    );
  };

  getCommentRules = async (): Promise<Result<InstagramCommentRuleModel[]>> => {
    return Fetch.Get<Result<InstagramCommentRuleModel[]>>(
      BASE + '/GetCommentRules',
      this.config,
    );
  };

  upsertCommentRule = async (
    model: InstagramCommentRuleUpsertModel,
  ): Promise<Result<InstagramCommentRuleModel>> => {
    return Fetch.Post<Result<InstagramCommentRuleModel>>(
      BASE + '/UpsertCommentRule',
      model,
      this.config,
    );
  };

  deleteCommentRule = async (ruleId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({ruleId: ruleId.toString()});
    return Fetch.Post<Result<null>>(
      BASE + `/DeleteCommentRule?${params.toString()}`,
      {},
      this.config,
    );
  };

  getInsightsDashboard = async (
    mediaLimit = 12,
  ): Promise<Result<InstagramInsightsDashboardModel>> => {
    const params = new URLSearchParams({mediaLimit: mediaLimit.toString()});
    return Fetch.Get<Result<InstagramInsightsDashboardModel>>(
      BASE + `/GetInsightsDashboard?${params.toString()}`,
      this.config,
    );
  };

  getProductShareDraft = async (
    productId: number,
  ): Promise<Result<InstagramProductShareDraftModel>> => {
    const params = new URLSearchParams({productId: productId.toString()});
    return Fetch.Get<Result<InstagramProductShareDraftModel>>(
      BASE + `/GetProductShareDraft?${params.toString()}`,
      this.config,
    );
  };

  shareProduct = async (
    model: InstagramShareProductModel,
  ): Promise<Result<InstagramMediaJobModel>> => {
    return Fetch.Post<Result<InstagramMediaJobModel>>(
      BASE + '/ShareProduct',
      model,
      this.config,
    );
  };
}
