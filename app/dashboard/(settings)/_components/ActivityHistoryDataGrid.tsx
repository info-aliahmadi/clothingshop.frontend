'use client';

import {useCallback, useMemo, useState} from 'react';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';
import Link from 'next/link';
import {
  Box,
  Button,
  Chip,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  BellOutlined,
  CommentOutlined,
  EnvironmentOutlined,
  LockOutlined,
  MailOutlined,
  MessageOutlined,
  PlusCircleOutlined,
  ShoppingOutlined,
  StarOutlined,
  TruckOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import {MRT_Row} from 'material-react-table';
import moment from 'moment-jalaali';

import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import DateTimeInput from '@dashboard/_components/DateTime/DateTimeInput';
import NotificationActivityService from '../_service/NotificationActivityService';
import NotificationActivityModel from '@root/app/types/NotificationActivityModel';
import {MRT_Column} from '@root/app/types/MRT_Column';
import GridDataBound from '@root/app/types/GridDataBound';
import FilterOperation from '@root/app/types/enums/FilterOperation';
import CONFIG from '@root/config';
import {DateTimeViewer, showDistanceToNow} from '@root/utils/DateViewer';

const EVENT_TYPES = [
  'Welcome',
  'NewCustomer',
  'OrderPaid',
  'PaidOrder',
  'OrderNote',
  'OrderShipped',
  'PasswordChanged',
  'AddressAdded',
  'AddressUpdated',
  'ReviewAdded',
  'ReviewReplied',
  'NewMessage',
  'NewEmail',
  'GiftCardPurchased',
  'GiftCardReceived',
  'GiftCardRedeemed',
  'CreditTopUpPaid',
  'OrderReturnRequested',
  'OrderReturnApproved',
  'OrderReturnRejected',
  'AbandonedCart',
] as const;

type DateFilterValue = string | Date | moment.Moment | '';
type ChannelFilter = '' | 'email' | 'sms' | 'none';

type PanelFilters = {
  audience: string;
  eventType: string;
  search: string;
  fromUtc: DateFilterValue;
  toUtc: DateFilterValue;
  channel: string;
};

const emptyFilters: PanelFilters = {
  audience: '',
  eventType: '',
  search: '',
  fromUtc: '',
  toUtc: '',
  channel: '',
};

const getEventIcon = (eventType: string) => {
  switch (eventType) {
    case 'Welcome':
    case 'NewCustomer':
      return <UserAddOutlined />;
    case 'OrderPaid':
    case 'PaidOrder':
      return <ShoppingOutlined />;
    case 'OrderNote':
    case 'ReviewReplied':
      return <CommentOutlined />;
    case 'OrderShipped':
      return <TruckOutlined />;
    case 'PasswordChanged':
      return <LockOutlined />;
    case 'AddressAdded':
      return <PlusCircleOutlined />;
    case 'AddressUpdated':
      return <EnvironmentOutlined />;
    case 'ReviewAdded':
      return <StarOutlined />;
    case 'NewMessage':
      return <MessageOutlined />;
    case 'NewEmail':
      return <MailOutlined />;
    default:
      return <BellOutlined />;
  }
};

const relatedHref = (activity: NotificationActivityModel): string | null => {
  if (!activity.relatedEntityId) return null;
  switch (activity.relatedEntityType) {
    case 'Order':
      return `/dashboard/order/${activity.relatedEntityId}`;
    case 'ProductReview':
      return '/dashboard/product/reviews';
    default:
      return null;
  }
};

const toFilterDate = (value: DateFilterValue): string | null => {
  if (!value) return null;
  const m = moment(value);
  // Force Latin digits — fa locale formats as ۲۰۲۶/۱۰/۱۵ which breaks DateTime.Parse on the API
  return m.isValid() ? m.clone().locale('en').format('YYYY/MM/DD') : null;
};

const buildPanelFilters = (applied: PanelFilters) => {
  const filters: Array<{
    id: string;
    type: string;
    operation: string;
    value: string | boolean;
  }> = [];

  if (applied.audience) {
    filters.push({
      id: 'audience',
      type: 'string',
      operation: 'equals',
      value: applied.audience,
    });
  }
  if (applied.eventType) {
    filters.push({
      id: 'eventType',
      type: 'string',
      operation: 'equals',
      value: applied.eventType,
    });
  }

  const from = toFilterDate(applied.fromUtc);
  if (from) {
    filters.push({
      id: 'createdOnUtc',
      type: 'dateTime',
      operation: FilterOperation.GreaterThanOrEqual,
      value: from,
    });
  }
  const to = toFilterDate(applied.toUtc);
  if (to) {
    filters.push({
      id: 'createdOnUtc',
      type: 'dateTime',
      operation: FilterOperation.LessThanOrEqual,
      value: to,
    });
  }

  const channel = applied.channel as ChannelFilter;
  if (channel === 'email') {
    filters.push({
      id: 'emailSent',
      type: 'boolean',
      operation: 'equals',
      value: true,
    });
  } else if (channel === 'sms') {
    filters.push({
      id: 'smsSent',
      type: 'boolean',
      operation: 'equals',
      value: true,
    });
  } else if (channel === 'none') {
    filters.push({
      id: 'emailSent',
      type: 'boolean',
      operation: 'equals',
      value: false,
    });
    filters.push({
      id: 'smsSent',
      type: 'boolean',
      operation: 'equals',
      value: false,
    });
  }

  return filters;
};

export default function ActivityHistoryDataGrid() {
  const t = useTranslations('');
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const service = useMemo(
    () => new NotificationActivityService(jwt ?? ''),
    [jwt],
  );
  const locale = session?.user?.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;

  const [draft, setDraft] = useState<PanelFilters>(emptyFilters);
  const [applied, setApplied] = useState<PanelFilters>(emptyFilters);
  const [refetch, setRefetch] = useState<number | undefined>(undefined);

  const eventTypeLabel = useCallback(
    (eventType: string) => {
      const known = EVENT_TYPES as readonly string[];
      if (!known.includes(eventType)) return eventType;
      return t(
        `pages.activityHistory.eventTypes.${eventType}` as Parameters<
          typeof t
        >[0],
      );
    },
    [t],
  );

  const columns = useMemo<MRT_Column<NotificationActivityModel>[]>(
    () => [
      {
        accessorKey: 'createdOnUtc',
        header: t('pages.activityHistory.columns.when'),
        type: 'dateTime',
        size: 180,
        Cell: ({row}: {row: MRT_Row<NotificationActivityModel>}) => (
          <Box>
            <Typography variant="body2">
              {DateTimeViewer(locale, new Date(row.original.createdOnUtc))}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {showDistanceToNow(
                locale,
                new Date(row.original.createdOnUtc),
              )}
            </Typography>
          </Box>
        ),
      },
      {
        accessorKey: 'eventType',
        header: t('pages.activityHistory.columns.event'),
        type: 'string',
        size: 160,
        Cell: ({row}: {row: MRT_Row<NotificationActivityModel>}) => (
          <Stack direction="row" spacing={1} sx={{alignItems: 'center'}}>
            <Box
              sx={{
                display: 'inline-flex',
                color: 'primary.main',
                fontSize: '1rem',
              }}>
              {getEventIcon(row.original.eventType)}
            </Box>
            <Typography variant="body2">
              {eventTypeLabel(row.original.eventType)}
            </Typography>
          </Stack>
        ),
      },
      {
        accessorKey: 'audience',
        header: t('pages.activityHistory.columns.audience'),
        type: 'string',
        size: 110,
        Cell: ({row}: {row: MRT_Row<NotificationActivityModel>}) => (
          <Chip
            size="small"
            label={
              row.original.audience === 'Admin'
                ? t('pages.activityHistory.audience.Admin')
                : t('pages.activityHistory.audience.Customer')
            }
            color={
              row.original.audience === 'Admin' ? 'secondary' : 'default'
            }
          />
        ),
      },
      {
        accessorKey: 'title',
        header: t('pages.activityHistory.columns.title'),
        type: 'string',
        size: 240,
        Cell: ({row}: {row: MRT_Row<NotificationActivityModel>}) => (
          <Box sx={{maxWidth: 280}}>
            <Typography variant="subtitle2" noWrap>
              {row.original.title || row.original.eventType}
            </Typography>
            {row.original.message ? (
              <Typography
                variant="caption"
                color="text.secondary"
                // noWrap
                // sx={{display: 'block'}}
                >
                {row.original.message}
              </Typography>
            ) : null}
          </Box>
        ),
      },
      {
        accessorKey: 'userName',
        header: t('pages.activityHistory.columns.user'),
        type: 'string',
        size: 140,
        Cell: ({row}: {row: MRT_Row<NotificationActivityModel>}) =>
          row.original.userName ||
          (row.original.userId ? `#${row.original.userId}` : '—'),
      },
      {
        accessorKey: 'emailSent',
        header: t('pages.activityHistory.channels.email'),
        type: 'boolean',
        size: 90,
      },
      {
        accessorKey: 'smsSent',
        header: t('pages.activityHistory.channels.sms'),
        type: 'boolean',
        size: 90,
      },
      {
        accessorKey: 'relatedEntityType',
        header: t('pages.activityHistory.columns.related'),
        type: 'string',
        size: 140,
        Cell: ({row}: {row: MRT_Row<NotificationActivityModel>}) => {
          const activity = row.original;
          const href = relatedHref(activity);
          if (href) {
            return (
              <Button
                component={Link}
                href={href}
                size="small"
                variant="text">
                {activity.relatedEntityType} #{activity.relatedEntityId}
              </Button>
            );
          }
          if (activity.relatedEntityType) {
            return (
              <Typography variant="body2">
                {activity.relatedEntityType}
                {activity.relatedEntityId
                  ? ` #${activity.relatedEntityId}`
                  : ''}
              </Typography>
            );
          }
          return '—';
        },
      },
    ],
    [t, locale, eventTypeLabel],
  );

  const handleList = useCallback(
    async (bound: GridDataBound) => {
      const panelFilters = buildPanelFilters(applied);
      const existing = bound.filters ? JSON.parse(bound.filters) : [];
      bound.filters = JSON.stringify([...existing, ...panelFilters]);
      if (applied.search.trim()) {
        bound.globalFilter = applied.search.trim();
      }
      return await service.getNotificationActivities(bound);
    },
    [service, applied],
  );

  const applyFilters = () => {
    setApplied({...draft});
    setRefetch(Date.now());
  };

  const resetFilters = () => {
    setDraft(emptyFilters);
    setApplied(emptyFilters);
    setRefetch(Date.now());
  };

  return (
    <MainCard title={t('pages.activityHistory.title')}>
      <Typography variant="body2" color="text.secondary" sx={{mb: 2, px: 0.5}}>
        {t('pages.activityHistory.subtitle')}
      </Typography>

      <Paper sx={{p: 2, mb: 2}}>
        <Grid container spacing={2} sx={{alignItems: 'center'}}>
          <Grid size={{xs: 12, sm: 6, md: 3}}>
            <TextField
              fullWidth
              size="small"
              label={t('pages.activityHistory.filters.search')}
              value={draft.search}
              onChange={(e) =>
                setDraft((prev) => ({...prev, search: e.target.value}))
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyFilters();
              }}
            />
          </Grid>
          <Grid size={{xs: 12, sm: 6, md: 2}}>
            <TextField
              fullWidth
              size="small"
              select
              label={t('pages.activityHistory.filters.audience')}
              value={draft.audience}
              onChange={(e) =>
                setDraft((prev) => ({...prev, audience: e.target.value}))
              }>
              <MenuItem value="">
                {t('pages.activityHistory.filters.all')}
              </MenuItem>
              <MenuItem value="Admin">
                {t('pages.activityHistory.audience.Admin')}
              </MenuItem>
              <MenuItem value="Customer">
                {t('pages.activityHistory.audience.Customer')}
              </MenuItem>
            </TextField>
          </Grid>
          <Grid size={{xs: 12, sm: 6, md: 2}}>
            <TextField
              fullWidth
              size="small"
              select
              label={t('pages.activityHistory.filters.eventType')}
              value={draft.eventType}
              onChange={(e) =>
                setDraft((prev) => ({...prev, eventType: e.target.value}))
              }>
              <MenuItem value="">
                {t('pages.activityHistory.filters.all')}
              </MenuItem>
              {EVENT_TYPES.map((type) => (
                <MenuItem key={type} value={type}>
                  {eventTypeLabel(type)}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{xs: 12, sm: 6, md: 2}}>
            <TextField
              fullWidth
              size="small"
              select
              label={t('pages.activityHistory.filters.channel')}
              value={draft.channel}
              onChange={(e) =>
                setDraft((prev) => ({...prev, channel: e.target.value}))
              }>
              <MenuItem value="">
                {t('pages.activityHistory.filters.all')}
              </MenuItem>
              <MenuItem value="email">
                {t('pages.activityHistory.filters.emailSent')}
              </MenuItem>
              <MenuItem value="sms">
                {t('pages.activityHistory.filters.smsSent')}
              </MenuItem>
              <MenuItem value="none">
                {t('pages.activityHistory.filters.noChannel')}
              </MenuItem>
            </TextField>
          </Grid>
          <Grid size={{xs: 12, sm: 6, md: 3}}>
            <DateTimeInput
              name="fromUtc"
              label={t('pages.activityHistory.filters.from')}
              showTime={false}
              defaultValue={draft.fromUtc as string | undefined}
              setFieldValue={(_field, value) =>
                setDraft((prev) => ({
                  ...prev,
                  fromUtc: value || '',
                }))
              }
            />
          </Grid>
          <Grid size={{xs: 12, sm: 6, md: 3}}>
            <DateTimeInput
              name="toUtc"
              label={t('pages.activityHistory.filters.to')}
              showTime={false}
              defaultValue={draft.toUtc as string | undefined}
              setFieldValue={(_field, value) =>
                setDraft((prev) => ({
                  ...prev,
                  toUtc: value || '',
                }))
              }
            />
          </Grid>
          <Grid size={12}>
            <Stack direction="row" spacing={1}>
              <Button variant="contained" onClick={applyFilters}>
                {t('pages.activityHistory.filters.apply')}
              </Button>
              <Button variant="outlined" onClick={resetFilters}>
                {t('pages.activityHistory.filters.reset')}
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      <TableCard>
        <MaterialTable
          columns={columns}
          dataApi={handleList}
          pageSize={20}
          enableColumnFilters={false}
          refetch={refetch}
        />
      </TableCard>
    </MainCard>
  );
}
