'use client';

import {useMemo} from 'react';
import {Box, Typography} from '@mui/material';
import {alpha, useTheme} from '@mui/material/styles';
import type {EChartsOption} from 'echarts';
import EChart from './EChart';

type Tone = 'primary' | 'info' | 'success' | 'warning' | 'secondary';

interface GrowthGaugeChartProps {
  title: string;
  percent: number;
  color?: Tone;
}

const GrowthGaugeChart = ({
  title,
  percent,
  color = 'primary',
}: GrowthGaugeChartProps) => {
  const theme = useTheme();
  const tone = theme.palette[color]?.main ?? theme.palette.primary.main;
  const clamped = Math.max(-100, Math.min(100, Number(percent) || 0));
  const display = Math.abs(clamped);
  const isLoss = clamped < 0;
  const activeColor = isLoss ? theme.palette.warning.main : tone;

  const option = useMemo<EChartsOption>(() => {
    return {
      animationDuration: 700,
      series: [
        {
          type: 'gauge',
          startAngle: 210,
          endAngle: -30,
          min: 0,
          max: 100,
          radius: '100%',
          center: ['50%', '58%'],
          pointer: {show: false},
          progress: {
            show: true,
            overlap: false,
            roundCap: true,
            clip: false,
            itemStyle: {
              color: activeColor,
              shadowBlur: 8,
              shadowColor: alpha(activeColor, 0.35),
            },
          },
          axisLine: {
            lineStyle: {
              width: 14,
              color: [[1, alpha(theme.palette.divider, 0.9)]],
            },
          },
          splitLine: {show: false},
          axisTick: {show: false},
          axisLabel: {show: false},
          data: [{value: display}],
          detail: {
            valueAnimation: true,
            offsetCenter: [0, '8%'],
            formatter: () =>
              `${clamped > 0 ? '+' : clamped < 0 ? '-' : ''}${display}%`,
            color: theme.palette.text.primary,
            fontSize: 18,
            fontWeight: 700,
            fontFamily: theme.typography.fontFamily,
          },
        },
      ],
    };
  }, [theme, activeColor, display, clamped]);

  return (
    <Box sx={{width: '100%', textAlign: 'center', pt: 0.5}}>
      <Typography
        variant="subtitle2"
        color="text.secondary"
        sx={{mb: 0.5, px: 1}}
        noWrap>
        {title}
      </Typography>
      <EChart option={option} height={160} />
    </Box>
  );
};

export default GrowthGaugeChart;
