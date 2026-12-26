'use client';

import PropTypes from 'prop-types';
import { useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';

// material-ui
import MuiBreadcrumbs from '@mui/material/Breadcrumbs';
import { Box, Grid, Typography } from '@mui/material';

// project imports
import MainCard from '../MainCard';

type MenuNode = {
  id?: string;
  title?: string;
  type?: string;
  url?: string;
  breadcrumbs?: boolean;
  children?: MenuNode[];
};

type MenuMatch = { item: MenuNode; parents: MenuNode[] };

function collectItems(nodes: MenuNode[] | undefined, parents: MenuNode[] = []): MenuMatch[] {
  if (!nodes?.length) return [];
  const result: MenuMatch[] = [];
  for (const node of nodes) {
    if (node.type === 'item' && node.url) {
      result.push({ item: node, parents });
    }
    if (node.children?.length) {
      result.push(...collectItems(node.children, [...parents, node]));
    }
  }
  return result;
}

function menuBaseUrl(url: string) {
  return url.replace(/\/(trash-)?list\/?$/, '');
}

function findByUrl(all: MenuMatch[], url: string): MenuMatch | null {
  return all.find(({ item }) => item.url === url) ?? null;
}

/** Prefer the `/list` item for an entity segment, e.g. product → /dashboard/product/list */
function findEntityListMatch(all: MenuMatch[], entity: string): MenuMatch | null {
  const listUrl = `/dashboard/${entity}/list`;
  const exactList = findByUrl(all, listUrl);
  if (exactList) return exactList;

  const base = `/dashboard/${entity}`;
  const candidates = all
    .filter(({ item }) => {
      if (!item.url) return false;
      return item.url === base || item.url.startsWith(`${base}/`);
    })
    .sort((a, b) => {
      const aList = a.item.url?.endsWith('/list') ? 1 : 0;
      const bList = b.item.url?.endsWith('/list') ? 1 : 0;
      if (aList !== bList) return bList - aList;
      return (a.item.url?.length ?? 0) - (b.item.url?.length ?? 0);
    });

  return candidates[0] ?? null;
}

function resolveMatch(path: string, navigation: { items?: MenuNode[] }): MenuMatch | null {
  const all = collectItems(navigation?.items);

  const exact = findByUrl(all, path);
  if (exact) return exact;

  // /dashboard/{entity}/add|edit/... → that entity's list menu item
  const opMatch = path.match(/^\/dashboard\/([^/]+)\/(add|edit)(?:\/|$)/);
  if (opMatch) {
    const entityMatch = findEntityListMatch(all, opMatch[1]);
    if (entityMatch) return entityMatch;
  }

  // Known sibling/detail routes
  const relatedMap: Array<[RegExp | string, string]> = [
    [/^\/dashboard\/email\//, '/dashboard/email/inbox'],
    [/^\/dashboard\/message\/(send|conversation)\//, '/dashboard/message/inbox'],
    [/^\/dashboard\/message\/send$/, '/dashboard/message/inbox'],
    [/^\/dashboard\/order\/\d+/, '/dashboard/order/list'],
    [/^\/dashboard\/giftCard\/[^/]+$/, '/dashboard/giftCard/list'],
    [/^\/dashboard\/credit\/(user|topUp)\//, '/dashboard/credit/list'],
    [/^\/dashboard\/product\/trash-list/, '/dashboard/product/list'],
    [/^\/dashboard\/order\/trash-list/, '/dashboard/order/list'],
    [/^\/dashboard\/article\/trash-list/, '/dashboard/article/list'],
    [/^\/dashboard\/email\/inbox\/trash/, '/dashboard/email/inbox'],
    [/^\/dashboard\/message\/inbox\/trash/, '/dashboard/message/inbox']
  ];

  for (const [pattern, menuUrl] of relatedMap) {
    const matches =
      typeof pattern === 'string' ? path === pattern || path.startsWith(pattern) : pattern.test(path);
    if (matches && path !== menuUrl) {
      const related = findByUrl(all, menuUrl);
      if (related) return related;
    }
  }

  // Prefix under a menu url: /dashboard/email/inbox/123
  const prefixed = all
    .filter(({ item }) => item.url && path.startsWith(`${item.url}/`))
    .sort((a, b) => (b.item.url?.length ?? 0) - (a.item.url?.length ?? 0));
  if (prefixed[0]) return prefixed[0];

  // /dashboard/product/edit/5 under /dashboard/product/list
  const entityPrefixed = all
    .filter(({ item }) => {
      if (!item.url) return false;
      const base = menuBaseUrl(item.url);
      if (!base || base === item.url) return false;
      return path === base || path.startsWith(`${base}/`);
    })
    .sort((a, b) => menuBaseUrl(b.item.url!).length - menuBaseUrl(a.item.url!).length);

  return entityPrefixed[0] ?? null;
}

function detectOperationTitleKey(path: string): string | null {
  const opMatch = path.match(/^\/dashboard\/([^/]+)\/(add|edit)(?:\/|$)/);
  if (opMatch) return `pages.cards.${opMatch[1]}-${opMatch[2]}`;

  if (path.startsWith('/dashboard/email/send')) return 'pages.cards.sendEmail';
  if (path.startsWith('/dashboard/message/send')) return 'pages.cards.sendMessage';
  if (path.startsWith('/dashboard/message/conversation/')) return 'pages.messagesInbox';
  if (path.match(/^\/dashboard\/order\/\d+/)) return 'pages.orderDetail';
  if (path.match(/^\/dashboard\/giftCard\/[^/]+$/) && !path.endsWith('/list')) {
    return 'pages.giftCardDetail';
  }
  if (path.startsWith('/dashboard/credit/topUp/')) return 'pages.creditTopUpDetail';
  if (path.startsWith('/dashboard/credit/user/')) return 'pages.creditWallet';
  if (path.startsWith('/dashboard/account/profile')) return 'pages.edit-profile';
  if (path.startsWith('/dashboard/account/change-password')) return 'pages.change-password';
  if (path === '/dashboard/settings' || path.startsWith('/dashboard/settings/')) return 'pages.settings';
  if (path.startsWith('/dashboard/ai-settings')) return 'pages.aiSettings';
  if (path.startsWith('/dashboard/change-language')) return 'pages.language';
  if (path.startsWith('/dashboard/history')) return 'pages.activityHistory.title';
  if (path.startsWith('/dashboard/database-backup')) return 'pages.databaseBackup.title';
  if (path.startsWith('/dashboard/logs')) return 'pages.consoleLogs.title';
  if (path.includes('/trash-list') || /\/trash\/?$/.test(path)) {
    // leave to menu match when possible; optional specific keys handled via match
    return null;
  }

  return null;
}

function safeT(t: (key: string) => string, key: string, fallback = ''): string {
  try {
    const value = t(key);
    if (value && value !== key) return value;
  } catch {
    // ignore missing keys
  }
  return fallback;
}

type Crumb = { label: string; href?: string };

function CrumbText({
  crumb,
  variant,
  isLast
}: {
  crumb: Crumb;
  variant: 'page' | 'header';
  isLast: boolean;
}) {
  const content = (
    <Typography
      color={isLast && variant !== 'header' ? 'text.primary' : 'text.secondary'}
      variant={variant === 'header' ? 'body2' : isLast ? 'subtitle1' : 'h6'}
      sx={{
        fontSize: variant === 'header' ? 13 : undefined,
        fontWeight: isLast && variant !== 'header' ? 700 : 500
      }}
      noWrap
    >
      {crumb.label}
    </Typography>
  );

  if (crumb.href && !isLast) {
    return (
      <Box
        component={Link}
        href={crumb.href}
        sx={{
          textDecoration: 'none',
          color: 'inherit',
          '&:hover .MuiTypography-root': {
            color: 'primary.main',
            textDecoration: 'underline'
          }
        }}
      >
        {content}
      </Box>
    );
  }

  return content;
}

// ==============================|| BREADCRUMBS ||============================== //

const Breadcrumbs = ({
  navigation,
  title,
  variant = 'page',
  ...others
}: {
  navigation: any;
  title: boolean;
  variant?: 'page' | 'header';
}) => {
  const t = useTranslations('');
  const path = usePathname();

  const match = useMemo(() => resolveMatch(path, navigation), [path, navigation]);
  const operationKey = useMemo(() => detectOperationTitleKey(path), [path]);

  const labelFor = (node?: MenuNode | null) => {
    if (!node) return '';
    return safeT(t, `navigation.${node.id}`, node.title ?? node.id ?? '');
  };

  const item = match?.item ?? null;
  const parents = match?.parents ?? [];
  const groupParent =
    [...parents].reverse().find((p) => p.type === 'group') ?? parents[0] ?? null;

  const isOnListPage = !!item?.url && path === item.url;
  const operationTitle = operationKey ? safeT(t, operationKey, '') : '';
  const isNestedPage = !isOnListPage && (!!operationTitle || (!!item && path !== item.url));

  const menuTitle = item ? labelFor(item) : '';
  const parentTitle = groupParent ? labelFor(groupParent) : '';

  const pageTitle =
    (isNestedPage && operationTitle) ||
    operationTitle ||
    menuTitle ||
    safeT(t, 'pages.dashboard', 'Dashboard');

  const shouldRender = !!item || !!operationTitle;
  if (!shouldRender) {
    return variant === 'header' ? <Box sx={{ minWidth: 0 }} /> : null;
  }

  if (variant !== 'header' && item && item.breadcrumbs === false && !isNestedPage) {
    return null;
  }

  // Trail examples:
  // list:     Sales / Products
  // add/edit: Sales / Products / Edit Product   (Products links to list)
  const crumbs: Crumb[] = [];

  if (path.startsWith('/dashboard/ai-settings')) {
    crumbs.push({ label: safeT(t, 'pages.settings', 'Settings'), href: '/dashboard/settings' });
    crumbs.push({ label: safeT(t, 'pages.aiSettings', 'AI & LLM Settings') });
  } else if (path.startsWith('/dashboard/database-backup')) {
    crumbs.push({ label: safeT(t, 'pages.settings', 'Settings'), href: '/dashboard/settings' });
    crumbs.push({ label: safeT(t, 'pages.databaseBackup.title', 'Database Backup') });
  } else if (path.startsWith('/dashboard/history')) {
    crumbs.push({ label: safeT(t, 'pages.settings', 'Settings'), href: '/dashboard/settings' });
    crumbs.push({ label: safeT(t, 'pages.activityHistory.title', 'Activity History') });
  } else if (path.startsWith('/dashboard/logs')) {
    crumbs.push({ label: safeT(t, 'pages.settings', 'Settings'), href: '/dashboard/settings' });
    crumbs.push({ label: safeT(t, 'pages.consoleLogs.title', 'Console Logs') });
  } else if (path.startsWith('/dashboard/change-language')) {
    crumbs.push({ label: safeT(t, 'pages.settings', 'Settings'), href: '/dashboard/settings' });
    crumbs.push({ label: safeT(t, 'pages.language', 'Language') });
  } else if (path.startsWith('/dashboard/account/change-password')) {
    crumbs.push({ label: safeT(t, 'pages.accountSettings', 'Account Settings'), href: '/dashboard/settings' });
    crumbs.push({ label: safeT(t, 'pages.change-password', 'Change Password') });
  } else {
    if (parentTitle) {
      crumbs.push({ label: parentTitle });
    }

    if (isNestedPage && menuTitle) {
      crumbs.push({ label: menuTitle, href: item?.url });
      crumbs.push({ label: operationTitle || menuTitle });
    } else if (menuTitle) {
      crumbs.push({ label: menuTitle });
    } else if (operationTitle) {
      crumbs.push({ label: operationTitle });
    }
  }

  const uniqueCrumbs = crumbs.filter((c, i) => i === 0 || c.label !== crumbs[i - 1]?.label);

  const crumbsNode = (
    <MuiBreadcrumbs
      aria-label="breadcrumb"
      separator={
        <Typography
          component="span"
          sx={{ color: 'text.secondary', mx: 0.25, fontSize: variant === 'header' ? 13 : undefined }}
        >
          /
        </Typography>
      }
      sx={
        variant === 'header'
          ? { '& .MuiBreadcrumbs-ol': { flexWrap: 'nowrap' }, mb: 0.5 }
          : undefined
      }
    >
      {uniqueCrumbs.map((crumb, index) => (
        <CrumbText
          key={`${crumb.label}-${index}`}
          crumb={crumb}
          variant={variant}
          isLast={index === uniqueCrumbs.length - 1}
        />
      ))}
    </MuiBreadcrumbs>
  );

  if (variant === 'header') {
    return (
      <Box sx={{ minWidth: 0 }}>
        {crumbsNode}
        {title && (
          <Typography
            variant="h4"
            noWrap
            sx={{
              color: 'text.primary',
              fontWeight: 700,
              fontSize: { xs: '1.125rem', sm: '1.25rem', md: '1.5rem' },
              lineHeight: 1.25,
              letterSpacing: '-0.01em'
            }}
          >
            {pageTitle}
          </Typography>
        )}
      </Box>
    );
  }

  return (
    <MainCard
      border={false}
      sx={{ mb: 3, bgcolor: 'transparent', boxShadow: '0 0 0 0 rgba(0,0,0,0)' }}
      {...others}
      content={false}
    >
      <Grid container sx={{ flexDirection: 'column', alignItems: 'flex-start' }} spacing={1}>
        <Grid size={12}>{crumbsNode}</Grid>
        {title && (
          <Grid sx={{ mt: 1 }}>
            <Typography
              variant="h5"
              sx={{ fontWeight: 700, color: 'text.primary', fontSize: { xs: '1.125rem', sm: '1.25rem' } }}
            >
              {pageTitle}
            </Typography>
          </Grid>
        )}
      </Grid>
    </MainCard>
  );
};

Breadcrumbs.propTypes = {
  navigation: PropTypes.object,
  title: PropTypes.bool,
  variant: PropTypes.oneOf(['page', 'header'])
};

export default Breadcrumbs;
