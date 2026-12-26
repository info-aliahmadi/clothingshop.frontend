'use client';

import {ReactNode} from 'react';
// material-ui
import {Avatar, Box, Chip, Grid, Stack, Typography} from '@mui/material';
import {alpha, useTheme} from '@mui/material/styles';
import {useTranslations} from 'next-intl';

// assets
import {RiseOutlined, FallOutlined} from '@ant-design/icons';
import MainCard from '@dashboard/_components/MainCard';

type Tone =
  | 'primary'
  | 'secondary'
  | 'error'
  | 'info'
  | 'success'
  | 'warning';

interface AnalyticEcommerceProps {
  color?: Tone;
  title: string;
  count: string;
  percentage?: number;
  isLoss?: boolean;
  extra?: string;
  icon?: ReactNode;
}

const AnalyticEcommerce = ({
  color = 'primary',
  title,
  count,
  percentage,
  isLoss,
  extra,
  icon,
}: AnalyticEcommerceProps) => {
  const t = useTranslations('');
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const tone = theme.palette[color];

  return (
    <MainCard contentSX={{p: 2.25}}>
      <Stack
        direction="row"
        sx={{alignItems: 'flex-start', justifyContent: 'space-between'}}
        spacing={1}>
        <Stack spacing={0.5} sx={{flex: 1, minWidth: 0}}>
          <Typography variant="h6" color="textSecondary">
            {title}
          </Typography>
          <Grid container sx={{alignItems: 'center'}}>
            <Grid size={12}>
              <Typography variant="h4" color="inherit">
                {count}
              </Typography>
            </Grid>
            {percentage != null && percentage > 0 && (
              <Grid size={12}>
                <Chip
                  variant="outlined"
                  color={color}
                  icon={
                    isLoss ? (
                      <FallOutlined
                        style={{fontSize: '0.75rem', color: 'inherit'}}
                      />
                    ) : (
                      <RiseOutlined
                        style={{fontSize: '0.75rem', color: 'inherit'}}
                      />
                    )
                  }
                  label={`${percentage}%`}
                  sx={{ml: 1.25, pl: 1}}
                  size="small"
                />
              </Grid>
            )}
          </Grid>
        </Stack>
        {icon ? (
          <Avatar
            sx={{
              width: 56,
              height: 56,
              bgcolor: isDark
                ? alpha(tone.main, 0.22)
                : (tone as {lighter?: string}).lighter ??
                  alpha(tone.main, 0.12),
              color: isDark ? tone.light : tone.main,
              fontSize: '1.5rem',
            }}>
            {icon}
          </Avatar>
        ) : null}
      </Stack>
      {extra != null && extra !== '' && (
        <Box sx={{pt: 2.25}}>
          <Typography variant="caption" color="textSecondary" component="div">
            {t.rich('pages.dashboardHome.extraThisYear', {
              extra,
              highlight: (chunks) => (
                <Typography
                  component="span"
                  variant="caption"
                  sx={{color: `${color}.main`}}>
                  {chunks}
                </Typography>
              ),
            })}
          </Typography>
        </Box>
      )}
    </MainCard>
  );
};

export default AnalyticEcommerce;
