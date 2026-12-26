'use client';

import {useMemo} from 'react';
import {alpha, useTheme} from '@mui/material/styles';
import type {EChartsOption} from 'echarts';
import EChart from './EChart';

export interface IncomeAreaChartSeries {
  name: string;
  data: number[];
}

interface IncomeAreaChartProps {
  categories: string[];
  series: IncomeAreaChartSeries[];
}

const IncomeAreaChart = ({categories, series}: IncomeAreaChartProps) => {
  const theme = useTheme();
  const primary = theme.palette.primary.main;
  const primaryDark = theme.palette.primary.dark;

  const option = useMemo<EChartsOption>(() => {
    const colors = [primary, primaryDark];
    return {
      color: colors,
      animationDuration: 600,
      animationEasing: 'cubicOut',
      grid: {
        left: 8,
        right: 16,
        top: 48,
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
          type: 'line',
          lineStyle: {
            color: alpha(primary, 0.35),
            width: 1.5,
          },
        },
      },
      legend: {
        top: 4,
        right: 8,
        icon: 'roundRect',
        itemWidth: 12,
        itemHeight: 8,
        textStyle: {
          color: theme.palette.text.secondary,
          fontFamily: theme.typography.fontFamily,
          fontSize: 12,
        },
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: categories,
        axisLine: {
          lineStyle: {color: theme.palette.divider},
        },
        axisTick: {show: false},
        axisLabel: {
          color: theme.palette.text.secondary,
          fontFamily: theme.typography.fontFamily,
          fontSize: 12,
        },
      },
      yAxis: {
        type: 'value',
        splitNumber: 4,
        axisLine: {show: false},
        axisTick: {show: false},
        axisLabel: {
          color: theme.palette.text.secondary,
          fontFamily: theme.typography.fontFamily,
          fontSize: 12,
        },
        splitLine: {
          lineStyle: {
            color: theme.palette.divider,
            type: 'solid',
          },
        },
      },
      series: series.map((item, index) => {
        const color = colors[index % colors.length];
        return {
          name: item.name,
          type: 'line' as const,
          smooth: true,
          symbol: 'circle',
          symbolSize: 7,
          showSymbol: false,
          lineStyle: {
            width: 2.5,
            color,
          },
          itemStyle: {
            color,
            borderWidth: 2,
            borderColor: theme.palette.background.paper,
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {offset: 0, color: alpha(color, 0.35)},
                {offset: 1, color: alpha(color, 0.02)},
              ],
            },
          },
          emphasis: {
            focus: 'series' as const,
            scale: true,
            showSymbol: true,
          },
          data: item.data,
        };
      }),
    };
  }, [categories, series, theme, primary, primaryDark]);

  return <EChart option={option} height={450} />;
};

export default IncomeAreaChart;
