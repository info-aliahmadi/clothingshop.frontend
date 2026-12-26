'use client';

import type {CSSProperties} from 'react';
import {useMemo} from 'react';
import dynamic from 'next/dynamic';
import {Box, useTheme} from '@mui/material';
import type {EChartsOption} from 'echarts';
import type {EChartsReactProps} from 'echarts-for-react';

const ReactECharts = dynamic(() => import('echarts-for-react'), {
  ssr: false,
  loading: () => null,
});

interface EChartProps {
  option: EChartsOption;
  height?: number | string;
  style?: CSSProperties;
  opts?: EChartsReactProps['opts'];
  notMerge?: boolean;
  lazyUpdate?: boolean;
}

/**
 * Client-only ECharts wrapper. Canvas renderer + auto resize; no SSR.
 */
export default function EChart({
  option,
  height = 360,
  style,
  opts,
  notMerge = true,
  lazyUpdate = true,
}: EChartProps) {
  const theme = useTheme();

  const mergedOpts = useMemo(
    () => ({
      renderer: 'canvas' as const,
      ...opts,
    }),
    [opts],
  );

  return (
    <Box
      sx={{
        width: '100%',
        height,
        direction: theme.direction,
        '& > div': {width: '100% !important', height: '100% !important'},
      }}>
      <ReactECharts
        option={option}
        opts={mergedOpts}
        notMerge={notMerge}
        lazyUpdate={lazyUpdate}
        style={{width: '100%', height: '100%', ...style}}
      />
    </Box>
  );
}
