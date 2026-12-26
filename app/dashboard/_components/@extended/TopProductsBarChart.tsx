'use client';

import {useMemo} from 'react';
import {alpha, useTheme} from '@mui/material/styles';
import type {EChartsOption} from 'echarts';
import EChart from './EChart';

export interface TopProductBarPoint {
  label: string;
  value: number;
}

interface TopProductsBarChartProps {
  data: TopProductBarPoint[];
  valueFormatter?: (val: number) => string;
  seriesName?: string;
}

const TopProductsBarChart = ({
  data,
  valueFormatter,
  seriesName = 'Sales',
}: TopProductsBarChartProps) => {
  const theme = useTheme();
  // Match AnalyticEcommerce sales tone (secondary).
  const barColor = theme.palette.secondary.main;
  // Ranked list: best at top
  const categories = useMemo(
    () => [...data].reverse().map((d) => d.label),
    [data],
  );
  const values = useMemo(
    () => [...data].reverse().map((d) => d.value),
    [data],
  );

  const option = useMemo<EChartsOption>(() => {
    const format = (val: number) =>
      valueFormatter ? valueFormatter(val) : String(val);

    return {
      animationDuration: 550,
      grid: {
        left: 8,
        right: 28,
        top: 12,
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
        valueFormatter: (value) =>
          typeof value === 'number' ? format(value) : String(value ?? ''),
      },
      xAxis: {
        type: 'value',
        axisLine: {show: false},
        axisTick: {show: false},
        axisLabel: {
          color: theme.palette.text.secondary,
          fontFamily: theme.typography.fontFamily,
          fontSize: 10,
          formatter: (value: number) => format(value),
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
          fontSize: 11,
          width: 90,
          overflow: 'truncate',
        },
      },
      series: [
        {
          name: seriesName,
          type: 'bar',
          data: values,
          barWidth: '58%',
          itemStyle: {
            borderRadius: [0, 10, 10, 0],
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                {offset: 0, color: alpha(barColor, 0.5)},
                {offset: 1, color: barColor},
              ],
            },
            shadowBlur: 10,
            shadowColor: alpha(barColor, 0.25),
            shadowOffsetX: 4,
          },
        },
      ],
    };
  }, [categories, values, theme, barColor, seriesName, valueFormatter]);

  return <EChart option={option} height={300} />;
};

export default TopProductsBarChart;
