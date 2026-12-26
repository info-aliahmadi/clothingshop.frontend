'use client';

import {useMemo} from 'react';
import {alpha, useTheme} from '@mui/material/styles';
import type {EChartsOption} from 'echarts';
import EChart from './EChart';

const categories = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const data = [58, 115, 28, 83, 63, 75, 35, 55];

const ReportAreaChart = () => {
  const theme = useTheme();
  const color = theme.palette.warning.main;

  const option = useMemo<EChartsOption>(() => {
    return {
      animationDuration: 500,
      grid: {
        left: 12,
        right: 12,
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
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: categories,
        axisLine: {show: false},
        axisTick: {show: false},
        axisLabel: {
          color: theme.palette.text.secondary,
          fontFamily: theme.typography.fontFamily,
          fontSize: 12,
        },
      },
      yAxis: {
        type: 'value',
        show: false,
        splitLine: {
          show: true,
          lineStyle: {
            color: theme.palette.divider,
            type: 'dashed',
          },
        },
      },
      series: [
        {
          type: 'line',
          smooth: true,
          showSymbol: false,
          data,
          lineStyle: {width: 2, color},
          itemStyle: {color},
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
        },
      ],
    };
  }, [theme, color]);

  return <EChart option={option} height={345} />;
};

export default ReportAreaChart;
