import Dot from '@dashboard/_components/@extended/Dot';
import Typography from '@mui/material/Typography';
import GiftCardStatus, {giftCardStatusLabelKeys} from '@root/app/types/enums/GiftCardStatus';
import {useTranslations} from 'next-intl';

export default function GiftCardStatusView({status}: Readonly<{status: GiftCardStatus}>) {
  const t = useTranslations('');
  let color = 'primary';

  switch (status) {
    case GiftCardStatus.Active:
      color = 'success';
      break;
    case GiftCardStatus.FullyRedeemed:
      color = 'info';
      break;
    case GiftCardStatus.Disabled:
      color = 'error';
      break;
    case GiftCardStatus.Expired:
      color = 'warning';
      break;
  }

  return (
    <>
      <Dot color={color} size={10} />
      <Typography sx={{mx: 1}}>{t(giftCardStatusLabelKeys[status] ?? 'fields.giftCard.status')}</Typography>
    </>
  );
}
