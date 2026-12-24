import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Colors } from '@/constants/theme';

const STROKE = 11;

export function ProgressRing({
  value,
  size,
  children,
}: PropsWithChildren<{ value: number; size: number }>) {
  const center = size / 2;
  const radius = (size - STROKE) / 2;
  const length = 2 * Math.PI * radius;
  const filled = Math.min(Math.max(value, 0), 1) * length;
  const circle = { cx: center, cy: center, r: radius, strokeWidth: STROKE, fill: 'none' };

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle {...circle} stroke={Colors.raised} />
        {filled > 0 && (
          <Circle
            {...circle}
            stroke={Colors.accent}
            strokeLinecap="round"
            strokeDasharray={[filled, length]}
            transform={`rotate(-90 ${center} ${center})`}
          />
        )}
      </Svg>
      <View style={styles.label}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
