// material-ui
import { styled } from '@mui/material/styles';
import { Box, BoxProps } from '@mui/material';

// ==============================|| DRAWER HEADER - STYLED ||============================== //

interface DrawerHeaderProps extends BoxProps {
  open?: boolean;
}

const DrawerHeaderStyled = styled(Box, { shouldForwardProp: (prop) => prop !== 'open' })<DrawerHeaderProps>(({ theme, open }) => ({
  ...theme.mixins.toolbar,
  display: 'flex',
  alignItems: 'center',
  justifyContent: open ? 'flex-start' : 'center',
  paddingInline: theme.spacing(open ? 2 : 0.5)
}));

export default DrawerHeaderStyled;
