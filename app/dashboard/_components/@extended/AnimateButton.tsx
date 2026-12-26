'use client';

import { motion, type TargetAndTransition } from 'framer-motion';

type AnimateType = 'rotate' | 'slide' | 'scale';

type AnimateButtonProps = Readonly<{
  children: React.ReactNode;
  type?: AnimateType;
  direction?: 'up' | 'down' | 'left' | 'right';
  offset?: number;
  scale?: {hover?: number; tap?: number} | number;
}>;

const slideOffset = (
  direction: NonNullable<AnimateButtonProps['direction']>,
  offset: number,
): TargetAndTransition => {
  switch (direction) {
    case 'up':
      return {y: -offset};
    case 'down':
      return {y: offset};
    case 'left':
      return {x: -offset};
    case 'right':
      return {x: offset};
  }
};

export default function AnimateButton({
  children,
  type = 'scale',
  direction = 'right',
  offset = 10,
  scale = {hover: 1.05, tap: 0.95},
}: AnimateButtonProps) {
  const scaleHover = typeof scale === 'number' ? scale : (scale.hover ?? 1.05);
  const scaleTap = typeof scale === 'number' ? scale : (scale.tap ?? 0.95);

  switch (type) {
    case 'rotate':
      return (
        <motion.div
          style={{display: 'inline-block'}}
          whileHover={{rotate: 4}}
          whileTap={{rotate: 0, scale: 0.95}}>
          {children}
        </motion.div>
      );
    case 'slide':
      return (
        <motion.div
          style={{display: 'inline-block'}}
          whileHover={slideOffset(direction, offset)}
          whileTap={{scale: 0.95}}>
          {children}
        </motion.div>
      );
    case 'scale':
    default:
      return (
        <motion.div
          style={{display: 'inline-block'}}
          whileHover={{scale: scaleHover}}
          whileTap={{scale: scaleTap}}>
          {children}
        </motion.div>
      );
  }
}
