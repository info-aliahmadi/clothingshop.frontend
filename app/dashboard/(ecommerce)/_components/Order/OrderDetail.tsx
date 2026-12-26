'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {
  Box,
  Button,
  Divider,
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
  OpenInNew,
  PaymentOutlined,
  TuneOutlined,
} from '@mui/icons-material';
import {useTranslations} from 'next-intl';
import {MRT_Row} from 'material-react-table';

import OrderChangeStatus from './OrderChangeStatus';
import OrderShipment from './OrderShipment';
import OrderItems from './OrderItems';
import OrderPaymentPanel from './OrderPaymentPanel';
import OrderNotesPanel from './OrderNotesPanel';
import OrderStatusView from './OrderStatusView';
import PaymentStatusView from './PaymentStatusView';
import ShippingStatusView from './ShippingStatusView';
import OrderModel from '../../_types/Order/OrderModel';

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
  return <Box sx={{pt: 2}}>{children}</Box>;
}

export default function OrderDetail({
  row,
  refetch,
}: Readonly<{row: MRT_Row<OrderModel>; refetch: () => void}>) {
  const t = useTranslations('');
  const router = useRouter();
  const [tab, setTab] = useState(0);
  const order = row.original;
  const fields = 'fields.order.';

  return (
    <Box
      sx={{
        width: '100%',
        p: {xs: 1.5, sm: 2},
        borderRadius: 2,
        border: 1,
        borderColor: 'divider',
        bgcolor: (theme) =>
          theme.palette.mode === 'dark'
            ? alpha(theme.palette.common.white, 0.02)
            : alpha(theme.palette.primary.main, 0.02),
      }}
    >
      <Stack
        direction={{xs: 'column', sm: 'row'}}
        spacing={1.5}
        sx={{
          alignItems: {xs: 'stretch', sm: 'center'},
          justifyContent: 'space-between',
          mb: 1.5,
        }}
      >
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          sx={{alignItems: 'center', flexWrap: 'wrap'}}
        >
          <Typography variant="subtitle2" sx={{fontWeight: 700}}>
            #{order.id}
          </Typography>
          <OrderStatusView status={order.orderStatusId} />
          <PaymentStatusView paymentStatus={order.paymentStatusId} />
          <ShippingStatusView status={order.shippingStatusId} />
          <Typography
            variant="body2"
            color="primary"
            sx={{fontWeight: 700, fontVariantNumeric: 'tabular-nums'}}
          >
            {order.finalPrice.toCurrency(order.userCurrencyType)}
          </Typography>
        </Stack>

        <Button
          size="small"
          variant="outlined"
          endIcon={<OpenInNew fontSize="small" />}
          onClick={() => router.push(`/dashboard/order/${order.id}`)}
          sx={{alignSelf: {xs: 'stretch', sm: 'center'}, flexShrink: 0}}
        >
          {t('buttons.order.open')}
        </Button>
      </Stack>

      <Divider sx={{mb: 1}} />

      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        variant="scrollable"
        allowScrollButtonsMobile
        sx={{
          minHeight: 44,
          borderBottom: 1,
          borderColor: 'divider',
          '& .MuiTab-root': {
            minHeight: 44,
            textTransform: 'none',
            fontWeight: 600,
            px: 1.5,
          },
          '& .MuiTabs-indicator': {
            height: 3,
            borderRadius: '3px 3px 0 0',
          },
        }}
      >
        <Tab
          icon={<TuneOutlined fontSize="small" />}
          iconPosition="start"
          label={t(fields + 'tabs.status')}
        />
        <Tab
          icon={<PaymentOutlined fontSize="small" />}
          iconPosition="start"
          label={t(fields + 'tabs.payment')}
        />
        <Tab
          icon={<LocalShippingOutlined fontSize="small" />}
          iconPosition="start"
          label={t(fields + 'tabs.shipment')}
        />
        <Tab
          icon={<Inventory2Outlined fontSize="small" />}
          iconPosition="start"
          label={t(fields + 'tabs.items')}
        />
        <Tab
          icon={<NotesOutlined fontSize="small" />}
          iconPosition="start"
          label={t(fields + 'tabs.notes')}
        />
      </Tabs>

      <TabPanel value={tab} index={0}>
        <OrderChangeStatus row={row} refetch={refetch} />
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
        <OrderShipment order={order} shipmentId={order.shipmentId} refetch={refetch} />
      </TabPanel>
      <TabPanel value={tab} index={3}>
        <OrderItems orderId={order.id} currency={order.userCurrencyType} />
      </TabPanel>
      <TabPanel value={tab} index={4}>
        <OrderNotesPanel orderId={order.id} />
      </TabPanel>
    </Box>
  );
}
