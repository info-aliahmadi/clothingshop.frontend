'use client';

import {useMemo} from 'react';
import {alpha, useTheme} from '@mui/material/styles';
import type {EChartsOption} from 'echarts';
import EChart from './EChart';

interface WeeklyOrdersBarChartProps {
  categories: string[];
  data: number[];
  seriesName?: string;
}

const WeeklyOrdersBarChart = ({
  categories,
  data,
  seriesName = 'Orders',
}: WeeklyOrdersBarChartProps) => {
  const theme = useTheme();
  // Match AnalyticEcommerce orders tone (success).
  const barColor = theme.palette.success.main;

  const option = useMemo<EChartsOption>(() => {
    return {
      animationDuration: 500,
      animationEasing: 'cubicOut',
      grid: {
        left: 8,
        right: 24,
        top: 16,
        bottom: 8,
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: theme.palette.background.paper,
        borderColor: theme.palette.divider,
        borderWidth: 1,
        textStyle: {
          color: theme.palette.text.primary,
          fontFamily: theme.typography.fontFamily,
          fontSize: 12,
        },
        axisPointer: {
          type: 'shadow',
          shadowStyle: {color: alpha(barColor, 0.1)},
        },
      },
      xAxis: {
        type: 'value',
        splitNumber: 3,
        axisLine: {show: false},
        axisTick: {show: false},
        axisLabel: {
          color: theme.palette.text.secondary,
          fontFamily: theme.typography.fontFamily,
          fontSize: 11,
        },
        splitLine: {
          lineStyle: {color: theme.palette.divider},
        },
      },
      yAxis: {
        type: 'category',
        data: categories,
        axisLine: {show: false},
        axisTick: {show: false},
        axisLabel: {
          color: theme.palette.text.secondary,
          fontFamily: theme.typography.fontFamily,
          fontSize: 12,
        },
      },
      series: [
        {
          name: seriesName,
          type: 'bar',
          data,
          barWidth: '55%',
          itemStyle: {
            borderRadius: [0, 10, 10, 0],
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                {offset: 0, color: alpha(barColor, 0.55)},
                {offset: 1, color: barColor},
              ],
            },
            shadowBlur: 10,
            shadowColor: alpha(barColor, 0.25),
            shadowOffsetX: 4,
          },
          emphasis: {
            itemStyle: {color: barColor},
          },
        },
      ],
    };
  }, [categories, data, theme, barColor, seriesName]);

  return <EChart option={option} height={320} />;
};

export default WeeklyOrdersBarChart;
