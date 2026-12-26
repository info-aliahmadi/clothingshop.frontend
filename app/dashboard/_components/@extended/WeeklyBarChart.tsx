'use client';

import {useMemo} from 'react';
import {alpha, useTheme} from '@mui/material/styles';
import type {EChartsOption} from 'echarts';
import EChart from './EChart';

interface WeeklyBarChartProps {
  categories: string[];
  data: number[];
}

const WeeklyBarChart = ({categories, data}: WeeklyBarChartProps) => {
  const theme = useTheme();
  const barColor = theme.palette.info.light;

  const option = useMemo<EChartsOption>(() => {
    return {
      animationDuration: 500,
      animationEasing: 'cubicOut',
      grid: {
        left: 12,
        right: 12,
        top: 20,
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
          shadowStyle: {
            color: alpha(barColor, 0.12),
          },
        },
      },
      xAxis: {
        type: 'category',
        data: categories,
        axisLine: {show: false},
        axisTick: {show: false},
        axisLabel: {
          color: theme.palette.text.secondary,
          fontFamily: theme.typography.fontFamily,
          fontSize: 11,
        },
      },
      yAxis: {
        type: 'value',
        show: false,
        splitLine: {show: false},
      },
      series: [
        {
          type: 'bar',
          data,
          barWidth: '42%',
          itemStyle: {
            borderRadius: [8, 8, 4, 4],
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {offset: 0, color: barColor},
                {offset: 1, color: alpha(barColor, 0.55)},
              ],
            },
            shadowBlur: 12,
            shadowColor: alpha(barColor, 0.28),
            shadowOffsetY: 6,
          },
          emphasis: {
            itemStyle: {
              color: barColor,
            },
          },
        },
      ],
    };
  }, [categories, data, theme, barColor]);

  return <EChart option={option} height={365} />;
};

export default WeeklyBarChart;
