import { useId } from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { Colors } from '@/constants/theme';

const DOT = 2.5;

/** A small smooth line with a fade below it. Needs at least two values. */
export function TrendChart({
  values,
  width,
  height,
}: {
  values: number[];
  width: number;
  height: number;
}) {
  const gradient = `fade${useId().replace(/\W/g, '')}`;
  if (values.length < 2) return null;

  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  const lineHeight = height * 0.6;
  const points = values.map((value, i) => ({
    x: DOT + (i / (values.length - 1)) * (width - DOT * 2),
    y: DOT + (range === 0 ? 0.5 : 1 - (value - min) / range) * lineHeight,
  }));
  const line = points
    .map(({ x, y }, i) => {
      if (i === 0) return `M${x},${y}`;
      const previous = points[i - 1];
      const middle = (previous.x + x) / 2;
      return `C${middle},${previous.y} ${middle},${y} ${x},${y}`;
    })
    .join(' ');

  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={Colors.accent} stopOpacity={0.3} />
          <Stop offset="1" stopColor={Colors.accent} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path
        d={`${line} L${points[points.length - 1].x},${height} L${points[0].x},${height} Z`}
        fill={`url(#${gradient})`}
      />
      <Path d={line} stroke={Colors.accent} strokeWidth={1.5} fill="none" />
      {points.map(({ x, y }, i) => (
        <Circle key={i} cx={x} cy={y} r={DOT} fill={Colors.accent} />
      ))}
    </Svg>
  );
}
