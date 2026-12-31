'use client';
import {ReactNode, useCallback, useEffect, useMemo, useState} from 'react';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';

// material-ui
import {
  Alert,
  Avatar,
  Box,
  Button,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemSecondaryAction,
  ListItemText,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import {alpha, useTheme} from '@mui/material/styles';
import type {Theme} from '@mui/material/styles';
import Link from 'next/link';

// project import
import OrdersTable from './_components/@extended/OrdersTable';
import IncomeAreaChart from './_components/@extended/IncomeAreaChart';
import WeeklyBarChart from './_components/@extended/WeeklyBarChart';
import WeeklyOrdersBarChart from './_components/@extended/WeeklyOrdersBarChart';
import SalesOrdersComboChart from './_components/@extended/SalesOrdersComboChart';
import GrowthGaugeChart from './_components/@extended/GrowthGaugeChart';
import OrderStatusDonutChart from './_components/@extended/OrderStatusDonutChart';
import PaymentPurposePieChart from './_components/@extended/PaymentPurposePieChart';
import TopProductsBarChart from './_components/@extended/TopProductsBarChart';
import SalesColumnChart from './_components/@extended/SalesColumnChart';
import MainCard from './_components/MainCard';
import AnalyticEcommerce from './_components/cards/statistics/AnalyticEcommerce';
import DashboardLoading from './loading';
import DashboardService from './_service/DashboardService';
import AdminDashboardOverviewModel, {
  DashboardSeriesPointModel,
} from './_types/Dashboard/AdminDashboardOverviewModel';

import {
  AreaChartOutlined,
  BarChartOutlined,
  BellOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  CommentOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  FileTextOutlined,
  FundOutlined,
  HistoryOutlined,
  InboxOutlined,
  LockOutlined,
  MailOutlined,
  MessageOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
  StarOutlined,
  TeamOutlined,
  TruckOutlined,
  UserAddOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import NotificationActivityModel from '@root/app/types/NotificationActivityModel';
import CONFIG from '@root/config';
import {useShopSettings} from '@root/app/ShopSettingsProvider';
import PaymentStatus, {
  paymentStatusLabelKeys,
} from '@root/app/types/enums/PaymentStatus';
import {showDistanceToNow} from '@root/utils/DateViewer';
import {resolveLanguageType} from '@root/utils/resolver';
import '@root/utils/extensions/numberExtensions';

const avatarSX = {
  width: 44,
  height: 44,
  fontSize: '1.25rem',
};

const actionSX = {
  mt: 0.75,
  ml: 1,
  top: 'auto',
  right: 'auto',
  alignSelf: 'flex-start',
  transform: 'none',
};

const FEED_LIST_MAX_HEIGHT = 400;

const feedListSx = {
  px: 0,
  py: 0,
  maxHeight: FEED_LIST_MAX_HEIGHT,
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  '& .MuiListItemButton-root': {
    py: 1.5,
    '& .MuiAvatar-root': avatarSX,
    '& .MuiListItemSecondaryAction-root': {
      ...actionSX,
      position: 'relative',
    },
  },
};

type ErrorKey = 'unauthorized' | 'loadFailed' | 'noData';

type IconTone =
  'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';

const iconAvatarSx = (theme: Theme, tone: IconTone) => {
  const color = theme.palette[tone];
  const isDark = theme.palette.mode === 'dark';
  return {
    color: isDark ? color.light : color.main,
    bgcolor: isDark
      ? alpha(color.main, 0.22)
      : ((color as {lighter?: string}).lighter ?? alpha(color.main, 0.12)),
  };
};

const mutedAvatarSx = (theme: Theme) => ({
  color: 'text.secondary',
  bgcolor:
    theme.palette.mode === 'dark'
      ? alpha(theme.palette.common.white, 0.08)
      : 'grey.100',
});

const ChartCardTitle = ({
  icon,
  tone = 'primary',
  children,
}: {
  icon: ReactNode;
  tone?: IconTone;
  children: ReactNode;
}) => {
  const theme = useTheme();
  return (
    <Stack direction="row" spacing={1} sx={{alignItems: 'center', minWidth: 0}}>
      <Avatar
        sx={{
          ...iconAvatarSx(theme, tone),
          width: 36,
          height: 36,
          fontSize: '1rem',
          flexShrink: 0,
        }}>
        {icon}
      </Avatar>
      <Typography variant="subtitle1" color="text.secondary" noWrap>
        {children}
      </Typography>
    </Stack>
  );
};

const DashboardDefault = () => {
  const t = useTranslations('');
  const theme = useTheme();
  const {data: session, status: sessionStatus} = useSession();
  const [slot, setSlot] = useState<'week' | 'month'>('week');
  const [period, setPeriod] = useState('week');
  const [loading, setLoading] = useState(true);
  const [errorKey, setErrorKey] = useState<ErrorKey | null>(null);
  const [overview, setOverview] = useState<AdminDashboardOverviewModel | null>(
    null,
  );
  const [adminActivities, setAdminActivities] = useState<
    NotificationActivityModel[]
  >([]);
  const [recentActivities, setRecentActivities] = useState<
    NotificationActivityModel[]
  >([]);

  const localeKey = resolveLanguageType(
    session?.user?.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE,
  );

  const formatSeriesLabel = useCallback(
    (point: DashboardSeriesPointModel, mode: 'day' | 'month') => {
      if (!point.date) return point.label;
      const date = new Date(point.date);
      if (Number.isNaN(date.getTime())) return point.label;
      return new Intl.DateTimeFormat(localeKey, {
        ...(mode === 'day'
          ? {weekday: 'short' as const}
          : {month: 'short' as const}),
      }).format(date);
    },
    [localeKey],
  );

  useEffect(() => {
    document.title =
      t('pages.dashboardHome.pageTitle') + ' | ' + CONFIG.APP_HEADER;
  }, [t]);

  useEffect(() => {
    if (sessionStatus === 'loading') return;
    const jwt = session?.accessToken;
    if (!jwt) {
      setLoading(false);
      setErrorKey('unauthorized');
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setErrorKey(null);
      try {
        const service = new DashboardService(jwt);
        const result = await service.getAdminDashboardOverview();
        if (cancelled) return;
        if (result?.succeeded && result.data) {
          const raw = result.data as AdminDashboardOverviewModel & {
            RecentPaidOrders?: AdminDashboardOverviewModel['recentPaidOrders'];
            RecentOrders?: AdminDashboardOverviewModel['recentOrders'];
          };
          setOverview({
            ...raw,
            ordersByStatus: raw.ordersByStatus ?? [],
            paymentsByPurpose: raw.paymentsByPurpose ?? [],
            topProductsBySales: raw.topProductsBySales ?? [],
            recentPaidOrders:
              raw.recentPaidOrders ?? raw.RecentPaidOrders ?? [],
            recentOrders: raw.recentOrders ?? raw.RecentOrders ?? [],
          });
          const [adminResult, recentResult] = await Promise.all([
            service.getAdminNotificationActivities(20),
            service.getRecentNotificationActivities(20),
          ]);
          if (!cancelled) {
            setAdminActivities(
              adminResult?.succeeded && adminResult.data
                ? adminResult.data
                : [],
            );
            setRecentActivities(
              recentResult?.succeeded && recentResult.data
                ? recentResult.data
                : [],
            );
          }
        } else {
          setErrorKey('loadFailed');
        }
      } catch {
        if (!cancelled) setErrorKey('loadFailed');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [session?.accessToken, sessionStatus]);

  const shop = useShopSettings();
  const currency = overview?.defaultCurrencyType ?? shop.currencyType;

  const formatMoney = (value: number) =>
    Number(value).toCurrency(currency) as string;

  const periodOptions = useMemo(
    () => [
      {value: 'week', label: t('pages.dashboardHome.thisWeek')},
      {value: 'month', label: t('pages.dashboardHome.thisMonth')},
      {value: 'year', label: t('pages.dashboardHome.thisYear')},
    ],
    [t],
  );

  const areaCategories = useMemo(() => {
    if (!overview) return [];
    const points =
      slot === 'month' ? overview.salesByMonth : overview.salesByDay;
    return points.map((p) =>
      formatSeriesLabel(p, slot === 'month' ? 'month' : 'day'),
    );
  }, [overview, slot, formatSeriesLabel]);

  const areaSeries = useMemo(() => {
    if (!overview) return [];
    if (slot === 'month') {
      return [
        {
          name: t('pages.dashboardHome.orders'),
          data: overview.ordersByMonth.map((p) => Number(p.value)),
        },
        {
          name: t('pages.dashboardHome.sales'),
          data: overview.salesByMonth.map((p) => Number(p.value)),
        },
      ];
    }
    return [
      {
        name: t('pages.dashboardHome.orders'),
        data: overview.ordersByDay.map((p) => Number(p.value)),
      },
      {
        name: t('pages.dashboardHome.sales'),
        data: overview.salesByDay.map((p) => Number(p.value)),
      },
    ];
  }, [overview, slot, t]);

  const weekBarCategories =
    overview?.salesByDay.map((p) => formatSeriesLabel(p, 'day')) ?? [];
  const weekBarData = overview?.salesByDay.map((p) => Number(p.value)) ?? [];

  const weekOrderCategories =
    overview?.ordersByDay.map((p) => formatSeriesLabel(p, 'day')) ?? [];
  const weekOrderData =
    overview?.ordersByDay.map((p) => Number(p.value)) ?? [];

  const comboCategories = useMemo(() => {
    if (!overview) return [];
    const points =
      slot === 'month' ? overview.salesByMonth : overview.salesByDay;
    return points.map((p) =>
      formatSeriesLabel(p, slot === 'month' ? 'month' : 'day'),
    );
  }, [overview, slot, formatSeriesLabel]);

  const comboOrders = useMemo(() => {
    if (!overview) return [];
    const points =
      slot === 'month' ? overview.ordersByMonth : overview.ordersByDay;
    return points.map((p) => Number(p.value));
  }, [overview, slot]);

  const comboSales = useMemo(() => {
    if (!overview) return [];
    const points =
      slot === 'month' ? overview.salesByMonth : overview.salesByDay;
    return points.map((p) => Number(p.value));
  }, [overview, slot]);

  const orderStatusLabels = useMemo(
    () =>
      ({
        Pending: t('fields.order.orderStatusTypes.Pending'),
        Processing: t('fields.order.orderStatusTypes.Processing'),
        Complete: t('fields.order.orderStatusTypes.Complete'),
        Cancelled: t('fields.order.orderStatusTypes.Cancelled'),
      }) as Record<string, string>,
    [t],
  );

  const paymentPurposeLabels = useMemo(
    () =>
      ({
        Order: t('fields.creditWithdrawal.paymentSources.Order'),
        CreditTopUp: t('fields.creditWithdrawal.paymentSources.CreditTopUp'),
        GiftCardPurchase: t(
          'fields.creditWithdrawal.paymentSources.GiftCardPurchase',
        ),
      }) as Record<string, string>,
    [t],
  );

  const orderStatusChartData = useMemo(() => {
    const points = overview?.ordersByStatus ?? [];
    return points.map((p) => {
      const key = p.key || p.label;
      return {
        name: orderStatusLabels[key] ?? key,
        value: Number(p.value),
      };
    });
  }, [overview, orderStatusLabels]);

  const paymentPurposeChartData = useMemo(() => {
    const points = overview?.paymentsByPurpose ?? [];
    return points.map((p) => {
      const key = p.key || p.label;
      return {
        name: paymentPurposeLabels[key] ?? key,
        value: Number(p.value),
      };
    });
  }, [overview, paymentPurposeLabels]);

  const topProductsChartData = useMemo(() => {
    const points = overview?.topProductsBySales ?? [];
    return points.map((p) => ({
      label: p.label || `#${p.productId}`,
      value: Number(p.value),
    }));
  }, [overview]);

  const salesReportCategories = useMemo(() => {
    if (!overview) return [];
    if (period === 'year' || period === 'month') {
      return overview.salesByMonth.map((p) => formatSeriesLabel(p, 'month'));
    }
    return overview.salesByDay.map((p) => formatSeriesLabel(p, 'day'));
  }, [overview, period, formatSeriesLabel]);

  const salesReportSeries = useMemo(() => {
    if (!overview) return [];
    const sales =
      period === 'year' || period === 'month'
        ? overview.salesByMonth.map((p) => Number(p.value))
        : overview.salesByDay.map((p) => Number(p.value));
    const orders =
      period === 'year' || period === 'month'
        ? overview.ordersByMonth.map((p) => Number(p.value))
        : overview.ordersByDay.map((p) => Number(p.value));
    return [
      {name: t('pages.dashboardHome.sales'), data: sales},
      {name: t('pages.dashboardHome.orders'), data: orders},
    ];
  }, [overview, period, t]);

  const salesReportTotal = useMemo(() => {
    if (!overview) return 0;
    if (period === 'year') return overview.extraSalesThisYear;
    if (period === 'month') {
      return overview.salesByMonth.at(-1)?.value ?? 0;
    }
    return overview.thisWeekSales;
  }, [overview, period]);

  const locale = session?.user?.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;

  const getActivityVisual = (eventType: string) => {
    switch (eventType) {
      case 'Welcome':
      case 'NewCustomer':
        return {icon: <UserAddOutlined />, tone: 'success' as const};
      case 'OrderPaid':
      case 'PaidOrder':
        return {icon: <ShoppingOutlined />, tone: 'primary' as const};
      case 'OrderNote':
        return {icon: <CommentOutlined />, tone: 'info' as const};
      case 'OrderShipped':
        return {icon: <TruckOutlined />, tone: 'secondary' as const};
      case 'PasswordChanged':
        return {icon: <LockOutlined />, tone: 'warning' as const};
      case 'AddressAdded':
        return {icon: <PlusCircleOutlined />, tone: 'success' as const};
      case 'AddressUpdated':
        return {icon: <EnvironmentOutlined />, tone: 'secondary' as const};
      case 'ReviewAdded':
        return {icon: <StarOutlined />, tone: 'warning' as const};
      case 'ReviewReplied':
        return {icon: <CommentOutlined />, tone: 'info' as const};
      case 'NewMessage':
        return {icon: <MessageOutlined />, tone: 'info' as const};
      case 'NewEmail':
        return {icon: <MailOutlined />, tone: 'info' as const};
      default:
        return {icon: <BellOutlined />, tone: 'primary' as const};
    }
  };

  const getPaymentVisual = (status?: PaymentStatus | null) => {
    switch (status) {
      case PaymentStatus.Paid:
        return {icon: <CheckCircleOutlined />, tone: 'success' as const};
      case PaymentStatus.Pending:
      case PaymentStatus.Authorized:
        return {icon: <WarningOutlined />, tone: 'warning' as const};
      case PaymentStatus.Failed:
      case PaymentStatus.Voided:
        return {icon: <CloseCircleOutlined />, tone: 'error' as const};
      case PaymentStatus.Refunded:
      case PaymentStatus.PartiallyRefunded:
        return {icon: <ReloadOutlined />, tone: 'secondary' as const};
      default:
        return {icon: <DollarOutlined />, tone: 'primary' as const};
    }
  };

  const renderActivityList = (
    items: NotificationActivityModel[],
    emptyLabel: string,
  ) => (
    <List component="nav" className="dashboard-scroll" sx={feedListSx}>
      {items.length === 0 ? (
        <ListItemButton disabled>
          <ListItemAvatar>
            <Avatar sx={mutedAvatarSx(theme)}>
              <InboxOutlined />
            </Avatar>
          </ListItemAvatar>
          <ListItemText primary={emptyLabel} />
        </ListItemButton>
      ) : (
        items.map((activity, index) => {
          const visual = getActivityVisual(activity.eventType);
          return (
            <ListItemButton
              key={activity.id}
              divider={index < items.length - 1}>
              <ListItemAvatar>
                <Avatar sx={iconAvatarSx(theme, visual.tone)}>
                  {visual.icon}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Typography variant="subtitle1" noWrap>
                    {activity.title || activity.message}
                  </Typography>
                }
                secondary={
                  <>
                    {activity.userName ? (
                      <Typography
                        sx={{display: 'block'}}
                        component="span"
                        variant="body2"
                        noWrap>
                        {activity.userName}
                      </Typography>
                    ) : null}
                    <Typography
                      component="span"
                      variant="caption"
                      color="text.secondary">
                      {showDistanceToNow(
                        locale,
                        new Date(activity.createdOnUtc),
                      )}
                    </Typography>
                  </>
                }
              />
              {activity.message && activity.title ? (
                <ListItemSecondaryAction>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    title={activity.message}
                    sx={{
                      maxWidth: 180,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}>
                    {activity.message}
                  </Typography>
                </ListItemSecondaryAction>
              ) : null}
            </ListItemButton>
          );
        })
      )}
    </List>
  );

  if (loading || sessionStatus === 'loading') {
    return <DashboardLoading />;
  }

  if (errorKey || !overview) {
    return (
      <Alert severity="error" icon={<WarningOutlined />} sx={{mt: 2}}>
        {t(
          `pages.dashboardHome.${errorKey ?? 'noData'}` as
            | 'pages.dashboardHome.unauthorized'
            | 'pages.dashboardHome.loadFailed'
            | 'pages.dashboardHome.noData',
        )}
      </Alert>
    );
  }

  return (
    <Grid container spacing={2.75}>
      <Grid size={{xs: 12, sm: 6, md: 3, lg: 3}}>
        <AnalyticEcommerce
          title={t('pages.dashboardHome.totalProducts')}
          count={overview.totalProducts.toLocaleString(localeKey)}
          percentage={Math.abs(Number(overview.productsChangePercent))}
          isLoss={overview.productsChangePercent < 0}
          color={overview.productsChangePercent < 0 ? 'warning' : 'primary'}
          extra={overview.extraProductsThisYear.toLocaleString(localeKey)}
          icon={<ShoppingOutlined />}
        />
      </Grid>
      <Grid size={{xs: 12, sm: 6, md: 3, lg: 3}}>
        <AnalyticEcommerce
          title={t('pages.dashboardHome.totalUsers')}
          count={overview.totalUsers.toLocaleString(localeKey)}
          percentage={Math.abs(Number(overview.usersChangePercent))}
          isLoss={overview.usersChangePercent < 0}
          color={overview.usersChangePercent < 0 ? 'warning' : 'info'}
          extra={overview.extraUsersThisYear.toLocaleString(localeKey)}
          icon={<TeamOutlined />}
        />
      </Grid>
      <Grid size={{xs: 12, sm: 6, md: 3, lg: 3}}>
        <AnalyticEcommerce
          title={t('pages.dashboardHome.totalOrders')}
          count={overview.totalOrders.toLocaleString(localeKey)}
          percentage={Math.abs(Number(overview.ordersChangePercent))}
          isLoss={overview.ordersChangePercent < 0}
          color={overview.ordersChangePercent < 0 ? 'warning' : 'success'}
          extra={overview.extraOrdersThisYear.toLocaleString(localeKey)}
          icon={<ShoppingCartOutlined />}
        />
      </Grid>
      <Grid size={{xs: 12, sm: 6, md: 3, lg: 3}}>
        <AnalyticEcommerce
          title={t('pages.dashboardHome.totalSales')}
          count={formatMoney(overview.totalSales)}
          percentage={Math.abs(Number(overview.salesChangePercent))}
          isLoss={overview.salesChangePercent < 0}
          color={overview.salesChangePercent < 0 ? 'warning' : 'secondary'}
          extra={formatMoney(overview.extraSalesThisYear)}
          icon={<DollarOutlined />}
        />
      </Grid>
      
      <Grid size={{xs: 12}}>
        <MainCard>
          <Box sx={{mb: 1.5}}>
            <ChartCardTitle icon={<FundOutlined />} tone="warning">
              {t('pages.dashboardHome.growthOverview')}
            </ChartCardTitle>
          </Box>
          <Grid container spacing={2.75}>
            <Grid size={{xs: 6, md: 3}}>
              <GrowthGaugeChart
                title={t('pages.dashboardHome.productsGrowth')}
                percent={Number(overview.productsChangePercent)}
                color="primary"
              />
            </Grid>
            <Grid size={{xs: 6, md: 3}}>
              <GrowthGaugeChart
                title={t('pages.dashboardHome.usersGrowth')}
                percent={Number(overview.usersChangePercent)}
                color="info"
              />
            </Grid>
            <Grid size={{xs: 6, md: 3}}>
              <GrowthGaugeChart
                title={t('pages.dashboardHome.ordersGrowth')}
                percent={Number(overview.ordersChangePercent)}
                color="success"
              />
            </Grid>
            <Grid size={{xs: 6, md: 3}}>
              <GrowthGaugeChart
                title={t('pages.dashboardHome.salesGrowth')}
                percent={Number(overview.salesChangePercent)}
                color="secondary"
              />
            </Grid>
          </Grid>
        </MainCard>
      </Grid>

      <Grid size={{xs: 12, md: 4}}>
        <MainCard content={false}>
          <Box sx={{p: 2, pb: 0, mb: 0.5}}>
            <ChartCardTitle icon={<FileTextOutlined />} tone="success">
              {t('pages.dashboardHome.orderStatusBreakdown')}
            </ChartCardTitle>
          </Box>
          <OrderStatusDonutChart data={orderStatusChartData} />
        </MainCard>
      </Grid>
      <Grid size={{xs: 12, md: 4}}>
        <MainCard content={false}>
          <Box sx={{p: 2, pb: 0, mb: 0.5}}>
            <ChartCardTitle icon={<DollarOutlined />} tone="info">
              {t('pages.dashboardHome.paymentPurposeBreakdown')}
            </ChartCardTitle>
          </Box>
          <PaymentPurposePieChart
            data={paymentPurposeChartData}
            valueFormatter={(val) => formatMoney(val)}
          />
        </MainCard>
      </Grid>
      <Grid size={{xs: 12, md: 4}}>
        <MainCard content={false}>
          <Box sx={{p: 2, pb: 0, mb: 0.5}}>
            <ChartCardTitle icon={<ShoppingOutlined />} tone="secondary">
              {t('pages.dashboardHome.topProducts')}
            </ChartCardTitle>
          </Box>
          <TopProductsBarChart
            data={topProductsChartData}
            seriesName={t('pages.dashboardHome.sales')}
            valueFormatter={(val) => formatMoney(val)}
          />
        </MainCard>
      </Grid>

      <Grid size={{xs: 12, md: 8}}>
        <MainCard content={false}>
          <Box sx={{p: 2, pb: 0, mb: 0.5}}>
            <ChartCardTitle icon={<AreaChartOutlined />} tone="success">
              {t('pages.dashboardHome.salesVsOrders')}
            </ChartCardTitle>
          </Box>
          <Box sx={{px: 1}}>
            <SalesOrdersComboChart
              categories={comboCategories}
              orders={comboOrders}
              sales={comboSales}
              ordersLabel={t('pages.dashboardHome.orders')}
              salesLabel={t('pages.dashboardHome.sales')}
              salesFormatter={(val) => formatMoney(val)}
            />
          </Box>
        </MainCard>
      </Grid>
      <Grid size={{xs: 12, md: 4}}>
        <MainCard content={false}>
          <Box sx={{p: 2, pb: 0, mb: 0.5}}>
            <ChartCardTitle icon={<ShoppingCartOutlined />} tone="success">
              {t('pages.dashboardHome.weeklyOrders')}
            </ChartCardTitle>
          </Box>
          <WeeklyOrdersBarChart
            categories={weekOrderCategories}
            data={weekOrderData}
            seriesName={t('pages.dashboardHome.orders')}
          />
        </MainCard>
      </Grid>

      <Grid size={{xs: 12, md: 8}}>
        <MainCard content={false}>
          <Box sx={{p: 2, pb: 0}}>
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                flexWrap: 'wrap',
                mb: 0.5,
              }}>
              <ChartCardTitle icon={<AreaChartOutlined />} tone="primary">
                {t('pages.dashboardHome.ordersAndSales')}
              </ChartCardTitle>
              <Stack direction="row" sx={{alignItems: 'center'}} spacing={0}>
                <Button
                  size="small"
                  startIcon={<CalendarOutlined />}
                  onClick={() => setSlot('month')}
                  color={slot === 'month' ? 'primary' : 'secondary'}
                  variant={slot === 'month' ? 'outlined' : 'text'}>
                  {t('pages.dashboardHome.month')}
                </Button>
                <Button
                  size="small"
                  startIcon={<BarChartOutlined />}
                  onClick={() => setSlot('week')}
                  color={slot === 'week' ? 'primary' : 'secondary'}
                  variant={slot === 'week' ? 'outlined' : 'text'}>
                  {t('pages.dashboardHome.week')}
                </Button>
              </Stack>
            </Stack>
          </Box>
          <Box sx={{pr: 2}}>
            <IncomeAreaChart categories={areaCategories} series={areaSeries} />
          </Box>
        </MainCard>
      </Grid>
      <Grid size={{xs: 12, md: 4}}>
        <MainCard content={false}>
          <Box sx={{p: 2, pb: 0}}>
            <Box sx={{mb: 1.5}}>
              <ChartCardTitle icon={<FundOutlined />} tone="info">
                {t('pages.dashboardHome.incomeOverview')}
              </ChartCardTitle>
            </Box>
            <Stack spacing={1} sx={{mb: 1}}>
              <Typography variant="h6" color="textSecondary">
                {t('pages.dashboardHome.thisWeekStatistics')}
              </Typography>
              <Typography variant="h3">
                {formatMoney(overview.thisWeekSales)}
              </Typography>
            </Stack>
          </Box>
          <WeeklyBarChart categories={weekBarCategories} data={weekBarData} />
        </MainCard>
      </Grid>

      <Grid size={{xs: 12, md: 8}}>
        <MainCard content={false}>
          <Box sx={{p: 2, pb: 1}}>
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                flexWrap: 'wrap',
              }}>
              <ChartCardTitle icon={<FileTextOutlined />} tone="primary">
                {t('pages.dashboardHome.recentOrders')}
              </ChartCardTitle>
              <Button
                component={Link}
                href="/dashboard/order/list"
                size="small"
                color="primary"
                variant="text">
                {t('pages.dashboardHome.viewAllOrders')}
              </Button>
            </Stack>
          </Box>
          <OrdersTable orders={overview.recentPaidOrders} />
        </MainCard>
      </Grid>
      <Grid size={{xs: 12, md: 4}}>
        <MainCard content={false}>
          <Box sx={{p: 2, pb: 1}}>
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                flexWrap: 'wrap',
              }}>
              <ChartCardTitle icon={<ShoppingCartOutlined />} tone="success">
                {t('pages.dashboardHome.latestOrders')}
              </ChartCardTitle>
              <Button
                component={Link}
                href="/dashboard/order/list"
                size="small"
                color="primary"
                variant="text">
                {t('pages.dashboardHome.viewAllOrders')}
              </Button>
            </Stack>
          </Box>
          <List component="nav" className="dashboard-scroll" sx={feedListSx}>
            {(overview.recentOrders ?? []).length === 0 ? (
              <ListItemButton disabled>
                <ListItemAvatar>
                  <Avatar sx={mutedAvatarSx(theme)}>
                    <InboxOutlined />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={t('pages.dashboardHome.noRecentOrders')}
                />
              </ListItemButton>
            ) : (
              overview.recentOrders.map((order, index) => {
                const visual = getPaymentVisual(order.paymentStatusId);
                const statusKey =
                  order.paymentStatusId != null
                    ? paymentStatusLabelKeys[order.paymentStatusId]
                    : undefined;
                return (
                  <ListItemButton
                    key={order.id}
                    divider={index < overview.recentOrders.length - 1}
                    component={Link}
                    href={`/dashboard/order/${order.id}`}>
                    <ListItemAvatar>
                      <Avatar sx={iconAvatarSx(theme, visual.tone)}>
                        {visual.icon}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography variant="subtitle1">
                          {t('pages.dashboardHome.orderNumber', {
                            id: order.id,
                          })}
                        </Typography>
                      }
                      secondary={
                        <>
                          {order.userName ? (
                            <Typography
                              sx={{display: 'block'}}
                              component="span"
                              variant="body2"
                              noWrap>
                              {order.userName}
                            </Typography>
                          ) : null}
                          <Typography
                            component="span"
                            variant="caption"
                            color="text.secondary">
                            {showDistanceToNow(
                              locale,
                              new Date(order.createdOnUtc),
                            )}
                          </Typography>
                        </>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Stack sx={{alignItems: 'flex-end'}}>
                        <Typography variant="subtitle1" noWrap>
                          {Number(order.finalPrice).toCurrency(
                            order.userCurrencyType,
                          )}
                        </Typography>
                        <Typography variant="h6" color="secondary" noWrap>
                          {statusKey ? t(statusKey) : '-'}
                        </Typography>
                      </Stack>
                    </ListItemSecondaryAction>
                  </ListItemButton>
                );
              })
            )}
          </List>
        </MainCard>
      </Grid>
      <Grid size={{xs: 12, md: 6}}>
        <MainCard content={false}>
          <Box sx={{p: 2, pb: 1}}>
            <ChartCardTitle icon={<BellOutlined />} tone="warning">
              {t('pages.dashboardHome.adminNotifications')}
            </ChartCardTitle>
          </Box>
          {renderActivityList(
            adminActivities,
            t('pages.dashboardHome.noActivities'),
          )}
        </MainCard>
      </Grid>
      <Grid size={{xs: 12, md: 6}}>
        <MainCard content={false}>
          <Box sx={{p: 2, pb: 1}}>
            <ChartCardTitle icon={<HistoryOutlined />} tone="info">
              {t('pages.dashboardHome.allRecentActivity')}
            </ChartCardTitle>
          </Box>
          {renderActivityList(
            recentActivities,
            t('pages.dashboardHome.noActivities'),
          )}
        </MainCard>
      </Grid>

      <Grid size={{xs: 12}}>
        <MainCard>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              flexWrap: 'wrap',
              mb: 1.5,
            }}>
            <ChartCardTitle icon={<BarChartOutlined />} tone="secondary">
              {t('pages.dashboardHome.salesReport')}
            </ChartCardTitle>
            <TextField
              id="sales-period-select"
              size="small"
              select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <Box
                      sx={{
                        display: 'inline-flex',
                        color: 'text.secondary',
                        mr: 1,
                        fontSize: '1.2rem',
                      }}>
                      <CalendarOutlined />
                    </Box>
                  ),
                },
              }}
              sx={{
                '& .MuiInputBase-input': {py: 0.5, fontSize: '0.875rem'},
                maxWidth: '100%',
              }}>
              {periodOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
          <Stack spacing={1} sx={{mb: 1}}>
            <Typography variant="h6" color="secondary">
              {t('pages.dashboardHome.sales')}
            </Typography>
            <Typography variant="h4">
              {formatMoney(Number(salesReportTotal))}
            </Typography>
          </Stack>
          <SalesColumnChart
            categories={salesReportCategories}
            series={salesReportSeries}
            valueFormatter={(val) => formatMoney(val)}
          />
        </MainCard>
      </Grid>
    </Grid>
  );
};

export default DashboardDefault;
