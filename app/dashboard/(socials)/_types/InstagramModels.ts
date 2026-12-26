export type InstagramConnectionModel = {
  id: number;
  instagramUserId: string;
  username?: string | null;
  name?: string | null;
  profilePictureUrl?: string | null;
  facebookPageId?: string | null;
  facebookPageName?: string | null;
  tokenExpiresAtUtc?: string | null;
  grantedScopes?: string | null;
  connectedByUserId: number;
  connectedAtUtc: string;
  isActive: boolean;
  isConfigured: boolean;
  accountTypeHint: string;
};

export type InstagramOAuthStartModel = {
  authorizationUrl: string;
};

export type InstagramConversationModel = {
  id: number;
  participantIgSid: string;
  participantUsername?: string | null;
  participantName?: string | null;
  participantProfilePictureUrl?: string | null;
  lastMessagePreview?: string | null;
  lastMessageAtUtc?: string | null;
  lastMessageFromCustomer: boolean;
  unreadCount: number;
};

export type InstagramMessageModel = {
  id: number;
  externalMessageId?: string | null;
  direction: 'inbound' | 'outbound' | string;
  text?: string | null;
  attachmentType?: string | null;
  attachmentUrl?: string | null;
  sentAtUtc: string;
  isRead: boolean;
  isHumanAgent: boolean;
  sentByAdminUserId?: number | null;
};

export type InstagramConversationDetailModel = {
  conversation: InstagramConversationModel;
  messages: InstagramMessageModel[];
};

export type InstagramReplyModel = {
  conversationId: number;
  text: string;
  useHumanAgentTag?: boolean;
};

export type InstagramPublishMediaType = 0 | 1 | 2; // Image, Carousel, Reel

export type InstagramMediaJobStatus = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type InstagramCreatePublishModel = {
  mediaType: InstagramPublishMediaType;
  caption?: string;
  fileIds: number[];
  coverFileId?: number | null;
  shareToFeed?: boolean;
  scheduledAtUtc?: string | null;
};

export type InstagramRescheduleModel = {
  jobId: number;
  scheduledAtUtc: string;
};

export type InstagramMediaJobModel = {
  id: number;
  mediaType: InstagramPublishMediaType;
  mediaTypeName: string;
  status: InstagramMediaJobStatus;
  statusName: string;
  caption?: string | null;
  fileIds: number[];
  previewUrls: string[];
  coverFileId?: number | null;
  shareToFeed: boolean;
  scheduledAtUtc?: string | null;
  publishedAtUtc?: string | null;
  createdAtUtc: string;
  publishedMediaId?: string | null;
  permalink?: string | null;
  errorMessage?: string | null;
  attemptCount: number;
};

export type InstagramRemoteMediaModel = {
  id: string;
  caption?: string | null;
  mediaType?: string | null;
  mediaUrl?: string | null;
  thumbnailUrl?: string | null;
  permalink?: string | null;
  timestampUtc?: string | null;
};

export type InstagramCommentMatchMode = 0 | 1 | 2;
export type InstagramCommentRuleAction = 0 | 1 | 2 | 3;

export type InstagramCommentModel = {
  id: number;
  externalCommentId: string;
  mediaId: string;
  parentCommentId?: string | null;
  text?: string | null;
  fromIgSid?: string | null;
  fromUsername?: string | null;
  commentedAtUtc: string;
  isHidden: boolean;
  isFromOwner: boolean;
  hasPublicReply: boolean;
  privateReplySent: boolean;
  matchedRuleId?: number | null;
  matchedRuleName?: string | null;
};

export type InstagramCommentReplyModel = {
  externalCommentId: string;
  message: string;
};

export type InstagramCommentHideModel = {
  externalCommentId: string;
  hide: boolean;
};

export type InstagramCommentRuleModel = {
  id: number;
  name: string;
  keyword: string;
  matchMode: InstagramCommentMatchMode;
  matchModeName: string;
  action: InstagramCommentRuleAction;
  actionName: string;
  replyTemplate?: string | null;
  isActive: boolean;
  priority: number;
  createdAtUtc: string;
};

export type InstagramCommentRuleUpsertModel = {
  id: number;
  name: string;
  keyword: string;
  matchMode: InstagramCommentMatchMode;
  action: InstagramCommentRuleAction;
  replyTemplate?: string | null;
  isActive: boolean;
  priority: number;
};

export type InstagramMetricPointModel = {
  endTimeUtc?: string | null;
  value: number;
};

export type InstagramMetricSeriesModel = {
  name: string;
  period: string;
  total: number;
  points: InstagramMetricPointModel[];
};

export type InstagramTopMediaInsightModel = {
  mediaId: string;
  caption?: string | null;
  mediaType?: string | null;
  mediaUrl?: string | null;
  thumbnailUrl?: string | null;
  permalink?: string | null;
  timestampUtc?: string | null;
  reach: number;
  likes: number;
  comments: number;
  saved: number;
  shares: number;
  totalInteractions: number;
  score: number;
};

export type InstagramBestTimeBucketModel = {
  dayOfWeek: number;
  dayOfWeekName: string;
  hourUtc: number;
  postCount: number;
  totalScore: number;
  averageScore: number;
};

export type InstagramInsightsDashboardModel = {
  username?: string | null;
  mediaSampleSize: number;
  accountMetrics: InstagramMetricSeriesModel[];
  topPosts: InstagramTopMediaInsightModel[];
  bestTimes: InstagramBestTimeBucketModel[];
  warnings: string[];
  generatedAtUtc: string;
};

export type InstagramProductShareDraftModel = {
  productId: number;
  name: string;
  caption: string;
  imagePreviewId?: number | null;
  fileIds: number[];
  productUrl?: string | null;
  published: boolean;
};

export type InstagramShareProductModel = {
  productId: number;
  caption?: string | null;
  scheduledAtUtc?: string | null;
};
