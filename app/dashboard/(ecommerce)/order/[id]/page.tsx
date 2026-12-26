'use client';

import {useCallback, useEffect, useState} from 'react';
import {useParams} from 'next/navigation';
import {
  Box,
  Grid,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import {alpha} from '@mui/material/styles';
import {
  Inventory2Outlined,
  LocalShippingOutlined,
  NotesOutlined,
  PaymentOutlined,
  TuneOutlined,
} from '@mui/icons-material';
import {useTranslations} from 'next-intl';
import {useSession} from 'next-auth/react';
import MainCard from '@dashboard/_components/MainCard';
import Notify from '@dashboard/_components/@extended/Notify';
import OrderService from '../../_service/OrderService';
import OrderModel from '../../_types/Order/OrderModel';
import OrderPageHeader from '../../_components/Order/OrderPageHeader';
import OrderChangeStatus from '../../_components/Order/OrderChangeStatus';
import OrderPaymentPanel from '../../_components/Order/OrderPaymentPanel';
import OrderShipment from '../../_components/Order/OrderShipment';
import OrderItems from '../../_components/Order/OrderItems';
import OrderNotesPanel from '../../_components/Order/OrderNotesPanel';
import OrderSummarySidebar from '../../_components/Order/OrderSummarySidebar';
import OrderDetailLoading from './loading';
import CONFIG from '@root/config';

function TabPanel({
  children,
  value,
  index,
}: {
  children: React.ReactNode;
  value: number;
  index: number;
}) {
  if (value !== index) return null;
  return <Box sx={{pt: 2.5}}>{children}</Box>;
}

export default function OrderDetailPage() {
  const t = useTranslations('');
  const params = useParams();
  const orderId = Number(params?.id);
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const service = new OrderService(jwt ?? '');

  const [order, setOrder] = useState<OrderModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);
  const [notify, setNotify] = useState<NotifyProps>({open: false});
  const [cancelling, setCancelling] = useState(false);
  const [invoicing, setInvoicing] = useState(false);

  const loadOrder = useCallback(() => {
    if (!orderId) return;
    setLoading(true);
    service
      .getOrderById(orderId)
      .then((result) => {
        if (result.succeeded !== true || !result.data) {
          setNotify({
            open: true,
            type: 'error',
            description: result.message || t('notification.error-description'),
          });
          setOrder(null);
          return;
        }
        setOrder(result.data);
      })
      .catch((error) => {
        setNotify({open: true, type: 'error', description: error?.message || error});
      })
      .finally(() => setLoading(false));
  }, [orderId, jwt]);

  useEffect(() => {
    document.title = `${t('pages.orderDetail')} #${orderId} - ${CONFIG.APP_HEADER}`;
    loadOrder();
  }, [orderId]);

  const handleCancel = () => {
    if (!order) return;
    setCancelling(true);
    service
      .cancelOrderByAdmin(order.id)
      .then((result) => {
        if (result.succeeded !== true) {
          setNotify({
            open: true,
            type: 'error',
            description: result.message || t('notification.error-description'),
          });
          return;
        }
        setNotify({open: true, description: t('fields.order.cancelSuccess')});
        loadOrder();
      })
      .catch((error) => {
        setNotify({open: true, type: 'error', description: error?.message || error});
      })
      .finally(() => setCancelling(false));
  };

  const handleInvoice = () => {
    if (!order) return;
    setInvoicing(true);
    service
      .downloadAdminInvoice(order.id)
      .then(() => setNotify({open: true, description: t('fields.order.invoiceDownloaded')}))
      .catch((error) => {
        setNotify({
          open: true,
          type: 'error',
          description: error?.message || t('notification.error-description'),
        });
      })
      .finally(() => setInvoicing(false));
  };

  if (loading) {
    return <OrderDetailLoading />;
  }

  if (!order) {
    return (
      <Grid container spacing={2}>
        <Notify notify={notify} setNotify={setNotify} />
        <Grid size={12}>
          <MainCard>
            <Typography color="text.secondary">{t('fields.order.notFound')}</Typography>
          </MainCard>
        </Grid>
      </Grid>
    );
  }

  return (
    <Stack spacing={2.5}>
      <Notify notify={notify} setNotify={setNotify} />

      <OrderPageHeader
        order={order}
        onCancel={handleCancel}
        onInvoice={handleInvoice}
        cancelling={cancelling}
        invoicing={invoicing}
      />

      <Grid container spacing={2.5} sx={{alignItems: 'flex-start'}}>
        <Grid size={{xs: 12, lg: 8}}>
          <MainCard contentSX={{pt: 1.5}}>
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              variant="scrollable"
              allowScrollButtonsMobile
              sx={{
                minHeight: 48,
                borderBottom: 1,
                borderColor: 'divider',
                '& .MuiTab-root': {
                  minHeight: 48,
                  textTransform: 'none',
                  fontWeight: 600,
                  px: 1.75,
                },
                '& .MuiTabs-indicator': {
                  height: 3,
                  borderRadius: '3px 3px 0 0',
                },
                '& .Mui-selected': {
                  color: 'primary.main',
                },
              }}
            >
              <Tab
                icon={<TuneOutlined fontSize="small" />}
                iconPosition="start"
                label={t('fields.order.tabs.status')}
              />
              <Tab
                icon={<PaymentOutlined fontSize="small" />}
                iconPosition="start"
                label={t('fields.order.tabs.payment')}
              />
              <Tab
                icon={<LocalShippingOutlined fontSize="small" />}
                iconPosition="start"
                label={t('fields.order.tabs.shipment')}
              />
              <Tab
                icon={<Inventory2Outlined fontSize="small" />}
                iconPosition="start"
                label={t('fields.order.tabs.items')}
              />
              <Tab
                icon={<NotesOutlined fontSize="small" />}
                iconPosition="start"
                label={t('fields.order.tabs.notes')}
              />
            </Tabs>

            <Box
              sx={{
                mt: 0.5,
                p: {xs: 0, sm: 0.5},
                borderRadius: 2,
                bgcolor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.common.white, 0.02)
                    : alpha(theme.palette.primary.main, 0.015),
              }}
            >
              <TabPanel value={tab} index={0}>
                <OrderChangeStatus order={order} refetch={loadOrder} />
              </TabPanel>
              <TabPanel value={tab} index={1}>
                <OrderPaymentPanel
                  orderId={order.id}
                  active={tab === 1}
                  finalPrice={order.finalPrice}
                  storeCreditAmount={order.storeCreditAmount}
                  currency={order.userCurrencyType}
                />
              </TabPanel>
              <TabPanel value={tab} index={2}>
                <OrderShipment
                  order={order}
                  shipmentId={order.shipmentId}
                  refetch={loadOrder}
                />
              </TabPanel>
              <TabPanel value={tab} index={3}>
                <OrderItems orderId={order.id} currency={order.userCurrencyType} />
              </TabPanel>
              <TabPanel value={tab} index={4}>
                <OrderNotesPanel orderId={order.id} />
              </TabPanel>
            </Box>
          </MainCard>
        </Grid>

        <Grid size={{xs: 12, lg: 4}}>
          <Box
            sx={{
              position: {lg: 'sticky'},
              top: {lg: 88},
            }}
          >
            <OrderSummarySidebar order={order} />
          </Box>
        </Grid>
      </Grid>
    </Stack>
  );
}
