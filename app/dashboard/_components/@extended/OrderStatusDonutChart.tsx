'use client';

import {useMemo} from 'react';
import {alpha, useTheme} from '@mui/material/styles';
import type {EChartsOption} from 'echarts';
import EChart from './EChart';

export interface DonutSlice {
  name: string;
  value: number;
}

interface OrderStatusDonutChartProps {
  data: DonutSlice[];
}

const OrderStatusDonutChart = ({data}: OrderStatusDonutChartProps) => {
  const theme = useTheme();
  // Same tones used by AnalyticEcommerce KPI cards.
  const palette = [
    theme.palette.primary.main,
    theme.palette.info.main,
    theme.palette.success.main,
    theme.palette.secondary.main,
    theme.palette.warning.main,
  ];

  const option = useMemo<EChartsOption>(() => {
    return {
      color: palette,
      animationDuration: 600,
      tooltip: {
        trigger: 'item',
        backgroundColor: theme.palette.background.paper,
        borderColor: theme.palette.divider,
        borderWidth: 1,
        textStyle: {
          color: theme.palette.text.primary,
          fontFamily: theme.typography.fontFamily,
          fontSize: 12,
        },
        formatter: '{b}: {c} ({d}%)',
      },
      legend: {
        bottom: 0,
        left: 'center',
        icon: 'circle',
        itemWidth: 8,
        itemHeight: 8,
        textStyle: {
          color: theme.palette.text.secondary,
          fontFamily: theme.typography.fontFamily,
          fontSize: 11,
        },
      },
      series: [
        {
          type: 'pie',
          radius: ['48%', '72%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 8,
            borderColor: theme.palette.background.paper,
            borderWidth: 3,
            shadowBlur: 8,
            shadowColor: alpha(theme.palette.common.black, 0.08),
          },
          label: {show: false},
          emphasis: {
            label: {
              show: true,
              fontSize: 13,
              fontWeight: 600,
              color: theme.palette.text.primary,
              fontFamily: theme.typography.fontFamily,
            },
            scaleSize: 6,
          },
          data: data.map((d) => ({name: d.name, value: d.value})),
        },
      ],
    };
  }, [data, theme, palette]);

  return <EChart option={option} height={300} />;
};

export default OrderStatusDonutChart;
