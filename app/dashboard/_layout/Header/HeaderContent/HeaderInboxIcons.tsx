'use client';

import {useCallback, useContext, useEffect, useState} from 'react';
import Link from 'next/link';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';
import {Badge, Box, IconButton, Tooltip} from '@mui/material';
import Email from '@mui/icons-material/Email';
import Message from '@mui/icons-material/Message';

import {AuthorizationContext} from '@dashboard/_components/Authorization/AuthorizationProvider';
import MessageService from '@dashboard/(crm)/_service/MessageService';
import EmailInboxService from '@dashboard/(crm)/_service/EmailInboxService';
import {
  CRM_ALL_EMAIL_INBOX_MANAGMENT,
  CRM_ALL_MESSAGE_MANAGMENT,
  CRM_EMAIL_INBOX_MANAGMENT,
  CRM_MESSAGE_MANAGMENT,
} from '@dashboard/_lib/Permissions';

const POLL_MS = 60_000;

function formatBadge(count: number): number | string {
  if (count <= 0) return 0;
  return count > 99 ? '99+' : count;
}

export default function HeaderInboxIcons() {
  const t = useTranslations('');
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const auth = useContext(AuthorizationContext);
  const permissions = auth?.permissions ?? [];

  const canMessages =
    permissions.includes(CRM_MESSAGE_MANAGMENT) ||
    permissions.includes(CRM_ALL_MESSAGE_MANAGMENT);
  const canEmails =
    permissions.includes(CRM_EMAIL_INBOX_MANAGMENT) ||
    permissions.includes(CRM_ALL_EMAIL_INBOX_MANAGMENT);

  const [messageCount, setMessageCount] = useState(0);
  const [emailCount, setEmailCount] = useState(0);

  const loadCounts = useCallback(async () => {
    if (!jwt) return;

    if (canMessages) {
      try {
        const res = await new MessageService(jwt).getUnreadMessageCount();
        if (res.succeeded) setMessageCount(res.data ?? 0);
      } catch {
        /* ignore */
      }
    }

    if (canEmails) {
      try {
        const res = await new EmailInboxService(jwt).getUnreadEmailCount();
        if (res.succeeded) setEmailCount(res.data ?? 0);
      } catch {
        /* ignore */
      }
    }
  }, [jwt, canMessages, canEmails]);

  useEffect(() => {
    if (auth?.loading || !jwt) return;
    if (!canMessages && !canEmails) return;

    loadCounts();
    const id = window.setInterval(loadCounts, POLL_MS);

    const onFocus = () => loadCounts();
    window.addEventListener('focus', onFocus);

    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', onFocus);
    };
  }, [auth?.loading, jwt, canMessages, canEmails, loadCounts]);

  if (auth?.loading || (!canMessages && !canEmails)) {
    return null;
  }

  const iconBtnSx = {
    color: 'text.secondary',
    width: 34,
    height: 34,
    p: 0.5
  };

  const badgeSx = {
    '& .MuiBadge-badge': {
      fontSize: 9,
      minWidth: 14,
      height: 14,
      padding: '0 3px',
      lineHeight: 1
    }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, gap: 0 }}>
      {canMessages && (
        <Tooltip title={t('tooltips.messages')}>
          <IconButton
            component={Link}
            href="/dashboard/message/inbox"
            color="secondary"
            sx={iconBtnSx}
            aria-label={t('tooltips.messages')}
          >
            <Badge
              badgeContent={formatBadge(messageCount)}
              color="error"
              invisible={messageCount <= 0}
              max={99}
              sx={badgeSx}
            >
              <Message sx={{ fontSize: 18 }} />
            </Badge>
          </IconButton>
        </Tooltip>
      )}
      {canEmails && (
        <Tooltip title={t('tooltips.emails')}>
          <IconButton
            component={Link}
            href="/dashboard/email/inbox"
            color="secondary"
            sx={iconBtnSx}
            aria-label={t('tooltips.emails')}
          >
            <Badge
              badgeContent={formatBadge(emailCount)}
              color="error"
              invisible={emailCount <= 0}
              max={99}
              sx={badgeSx}
            >
              <Email sx={{ fontSize: 18 }} />
            </Badge>
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
}
