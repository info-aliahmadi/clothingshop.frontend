'use client';

import {useMemo} from 'react';
import {alpha, useTheme} from '@mui/material/styles';
import type {EChartsOption} from 'echarts';
import EChart from './EChart';

interface SalesOrdersComboChartProps {
  categories: string[];
  orders: number[];
  sales: number[];
  ordersLabel?: string;
  salesLabel?: string;
  salesFormatter?: (val: number) => string;
}

const SalesOrdersComboChart = ({
  categories,
  orders,
  sales,
  ordersLabel = 'Orders',
  salesLabel = 'Sales',
  salesFormatter,
}: SalesOrdersComboChartProps) => {
  const theme = useTheme();
  // Match AnalyticEcommerce: orders=success, sales=secondary.
  const ordersColor = theme.palette.success.main;
  const salesColor = theme.palette.secondary.main;

  const option = useMemo<EChartsOption>(() => {
    const formatSales = (val: number) =>
      salesFormatter ? salesFormatter(val) : String(val);

    return {
      color: [ordersColor, salesColor],
      animationDuration: 600,
      animationEasing: 'cubicOut',
      grid: {
        left: 8,
        right: 8,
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
        axisPointer: {type: 'cross'},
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
        axisLine: {lineStyle: {color: theme.palette.divider}},
        axisTick: {show: false},
        axisLabel: {
          color: theme.palette.text.secondary,
          fontFamily: theme.typography.fontFamily,
          fontSize: 11,
        },
      },
      yAxis: [
        {
          type: 'value',
          name: ordersLabel,
          nameTextStyle: {
            color: theme.palette.text.secondary,
            fontSize: 11,
          },
          splitNumber: 4,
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
        {
          type: 'value',
          name: salesLabel,
          nameTextStyle: {
            color: theme.palette.text.secondary,
            fontSize: 11,
          },
          splitNumber: 4,
          axisLine: {show: false},
          axisTick: {show: false},
          axisLabel: {
            color: theme.palette.text.secondary,
            fontFamily: theme.typography.fontFamily,
            fontSize: 11,
            formatter: (value: number) => formatSales(value),
          },
          splitLine: {show: false},
        },
      ],
      series: [
        {
          name: ordersLabel,
          type: 'bar',
          data: orders,
          barMaxWidth: 22,
          itemStyle: {
            borderRadius: [6, 6, 2, 2],
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {offset: 0, color: ordersColor},
                {offset: 1, color: alpha(ordersColor, 0.55)},
              ],
            },
          },
        },
        {
          name: salesLabel,
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          showSymbol: false,
          symbol: 'circle',
          symbolSize: 7,
          data: sales,
          lineStyle: {width: 2.5, color: salesColor},
          itemStyle: {
            color: salesColor,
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
                {offset: 0, color: alpha(salesColor, 0.22)},
                {offset: 1, color: alpha(salesColor, 0.02)},
              ],
            },
          },
          emphasis: {focus: 'series', scale: true},
        },
      ],
    };
  }, [
    categories,
    orders,
    sales,
    ordersLabel,
    salesLabel,
    salesFormatter,
    theme,
    ordersColor,
    salesColor,
  ]);

  return <EChart option={option} height={320} />;
};

export default SalesOrdersComboChart;
