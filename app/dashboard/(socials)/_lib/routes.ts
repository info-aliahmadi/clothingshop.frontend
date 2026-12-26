import {
  SOCIALS_INSTAGRAM_CONNECTION,
  SOCIALS_INSTAGRAM_INBOX,
  SOCIALS_INSTAGRAM_PUBLISH,
  SOCIALS_INSTAGRAM_COMMENTS,
  SOCIALS_INSTAGRAM_INSIGHTS,
} from '../../_lib/Permissions';

const socialsRoutes = [
  {
    path: '/dashboard/instagram/connection',
    permission: SOCIALS_INSTAGRAM_CONNECTION,
  },
  {
    path: '/dashboard/instagram/inbox',
    permission: SOCIALS_INSTAGRAM_INBOX,
  },
  {
    path: '/dashboard/instagram/inbox/[conversationId]',
    permission: SOCIALS_INSTAGRAM_INBOX,
  },
  {
    path: '/dashboard/instagram/composer',
    permission: SOCIALS_INSTAGRAM_PUBLISH,
  },
  {
    path: '/dashboard/instagram/share-product',
    permission: SOCIALS_INSTAGRAM_PUBLISH,
  },
  {
    path: '/dashboard/instagram/scheduled',
    permission: SOCIALS_INSTAGRAM_PUBLISH,
  },
  {
    path: '/dashboard/instagram/media',
    permission: SOCIALS_INSTAGRAM_PUBLISH,
  },
  {
    path: '/dashboard/instagram/comments',
    permission: SOCIALS_INSTAGRAM_COMMENTS,
  },
  {
    path: '/dashboard/instagram/comment-rules',
    permission: SOCIALS_INSTAGRAM_COMMENTS,
  },
  {
    path: '/dashboard/instagram/insights',
    permission: SOCIALS_INSTAGRAM_INSIGHTS,
  },
];

export default socialsRoutes;
