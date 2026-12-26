'use client';

import {useMemo} from 'react';
import {alpha, useTheme} from '@mui/material/styles';
import type {EChartsOption} from 'echarts';
import EChart from './EChart';

export interface PieSlice {
  name: string;
  value: number;
}

interface PaymentPurposePieChartProps {
  data: PieSlice[];
  valueFormatter?: (val: number) => string;
}

const PaymentPurposePieChart = ({
  data,
  valueFormatter,
}: PaymentPurposePieChartProps) => {
  const theme = useTheme();
  // Same tones used by AnalyticEcommerce KPI cards.
  const palette = [
    theme.palette.primary.main,
    theme.palette.info.main,
    theme.palette.success.main,
    theme.palette.secondary.main,
  ];

  const option = useMemo<EChartsOption>(() => {
    const format = (val: number) =>
      valueFormatter ? valueFormatter(val) : String(val);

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
        formatter: (params: any) => {
          const value = Number(params.value) || 0;
          return `${params.name}<br/>${format(value)} (${params.percent}%)`;
        },
      },
      legend: {
        bottom: 0,
        left: 'center',
        icon: 'roundRect',
        itemWidth: 10,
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
          roseType: 'radius',
          radius: ['18%', '68%'],
          center: ['50%', '44%'],
          itemStyle: {
            borderRadius: 6,
            borderColor: theme.palette.background.paper,
            borderWidth: 2,
            shadowBlur: 10,
            shadowColor: alpha(theme.palette.common.black, 0.1),
          },
          label: {show: false},
          emphasis: {
            label: {
              show: true,
              fontSize: 12,
              fontWeight: 600,
              color: theme.palette.text.primary,
              fontFamily: theme.typography.fontFamily,
            },
          },
          data: data.map((d) => ({name: d.name, value: d.value})),
        },
      ],
    };
  }, [data, theme, palette, valueFormatter]);

  return <EChart option={option} height={300} />;
};

export default PaymentPurposePieChart;
