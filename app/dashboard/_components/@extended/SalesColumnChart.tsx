'use client';

import {useMemo} from 'react';
import {useMediaQuery} from '@mui/material';
import {alpha, useTheme} from '@mui/material/styles';
import type {EChartsOption} from 'echarts';
import EChart from './EChart';

export interface SalesColumnChartSeries {
  name: string;
  data: number[];
}

interface SalesColumnChartProps {
  categories: string[];
  series: SalesColumnChartSeries[];
  valueFormatter?: (val: number) => string;
}

const SalesColumnChart = ({
  categories,
  series,
  valueFormatter,
}: SalesColumnChartProps) => {
  const theme = useTheme();
  const showYAxis = useMediaQuery(theme.breakpoints.up('sm'));
  const warning = theme.palette.warning.main;
  const primary = theme.palette.primary.main;

  const option = useMemo<EChartsOption>(() => {
    const colors = [warning, primary];
    const formatValue = (val: number) =>
      valueFormatter ? valueFormatter(val) : String(val);

    return {
      color: colors,
      animationDuration: 600,
      animationEasing: 'cubicOut',
      grid: {
        left: showYAxis ? 8 : 12,
        right: 12,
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
          type: 'shadow',
          shadowStyle: {
            color: alpha(primary, 0.08),
          },
        },
        valueFormatter: (value) =>
          typeof value === 'number' ? formatValue(value) : String(value ?? ''),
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
        show: showYAxis,
        splitNumber: 4,
        axisLine: {show: false},
        axisTick: {show: false},
        axisLabel: {
          color: theme.palette.text.secondary,
          fontFamily: theme.typography.fontFamily,
          fontSize: 11,
          formatter: (value: number) => formatValue(value),
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: theme.palette.divider,
          },
        },
      },
      series: series.map((item, index) => {
        const color = colors[index % colors.length];
        return {
          name: item.name,
          type: 'bar' as const,
          data: item.data,
          barMaxWidth: 28,
          barGap: '28%',
          itemStyle: {
            borderRadius: [6, 6, 2, 2],
            color: {
              type: 'linear' as const,
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {offset: 0, color},
                {offset: 1, color: alpha(color, 0.65)},
              ],
            },
          },
          emphasis: {
            itemStyle: {
              color,
              shadowBlur: 10,
              shadowColor: alpha(color, 0.35),
            },
          },
        };
      }),
    };
  }, [categories, series, theme, showYAxis, warning, primary, valueFormatter]);

  return <EChart option={option} height={430} />;
};

export default SalesColumnChart;
