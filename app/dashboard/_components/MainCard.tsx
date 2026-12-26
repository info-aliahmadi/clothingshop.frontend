import PropTypes from 'prop-types';
import { forwardRef } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import { Card, CardContent, CardHeader, Divider, Typography } from '@mui/material';

// project import
import Highlighter from './third-party/Highlighter';

// header style
const headerSX = {
  p: '12px',
  '& .MuiCardHeader-action': { m: '0px auto', alignSelf: 'center' }
};

// ==============================|| CUSTOM - MAIN CARD ||============================== //

// eslint-disable-next-line react/display-name
const MainCard = forwardRef(
  function ({
    border = true, boxShadow = true, children, content = true, contentSX = {}, darkTitle, elevation, secondary, shadow, sx = {}, title, codeHighlight, ...others
  }: { border?: boolean, boxShadow?: any, children?: any, content?: any, contentSX?: any, darkTitle?: any, elevation?: any, secondary?: any, shadow?: any, sx?: any, title?: any, codeHighlight?: any },
    ref) {
    const theme = useTheme();
    const themeMode = theme.palette.mode;
    boxShadow = themeMode === 'dark' ? boxShadow || true : boxShadow;

    return (
      <Card
        className={themeMode == 'light' ? 'scroll' : 'scroll-dark'}
        component="div"
        elevation={elevation || 0}
        ref={ref as React.Ref<HTMLDivElement>}
        {...others}
        sx={{
          borderWidth: 0,
          borderRadius: '1.25rem',
          backgroundImage: 'none',
          boxShadow: boxShadow
            ? shadow || theme.shadows[1]
            : theme.palette.mode === 'dark'
              ? '0 4px 24px rgba(0, 0, 0, 0.3)'
              : '0px 18px 40px rgba(112, 144, 176, 0.12)',
          '& pre': {
            m: 0,
            p: '16px !important',
            fontFamily: theme.typography.fontFamily,
            fontSize: '0.75rem'
          },
          // List pages put the add button in the header and the table in the body.
          // Maintain uniform 12px padding around the header/add button.
          '&:has(> .MuiCardContent-root > .table-card) > .MuiCardHeader-root': {
            padding: '12px'
          },
          '&:has(> .MuiCardHeader-root) > .MuiCardContent-root:has(> .table-card)': {
            paddingTop: 0
          },
          ...sx
        }}
      >
        {/* card header and action */}
        {!darkTitle && title && (
          <CardHeader sx={headerSX} title={title} action={secondary} />
        )}
        {darkTitle && title && <CardHeader sx={headerSX} title={<Typography variant="h3">{title}</Typography>} action={secondary} />}

        {/* card content */}
        {content && <CardContent sx={contentSX}>{children}</CardContent>}
        {!content && children}

        {/* card footer - clipboard & highlighter  */}
        {codeHighlight && (
          <>
            <Divider sx={{ borderStyle: 'dashed' }} />
            <Highlighter codeHighlight={codeHighlight}>
              {children}
            </Highlighter>
          </>
        )}
      </Card>
    );
  }
);

MainCard.propTypes = {
  border: PropTypes.bool,
  boxShadow: PropTypes.bool,
  contentSX: PropTypes.object,
  darkTitle: PropTypes.bool,
  elevation: PropTypes.number,
  secondary: PropTypes.node,
  shadow: PropTypes.string,
  sx: PropTypes.object,
  title: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
  codeHighlight: PropTypes.bool,
  content: PropTypes.bool,
  children: PropTypes.node
};

export default MainCard;
