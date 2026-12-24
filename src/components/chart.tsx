import { useState } from 'react';
import { Platform, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, G, Line, Path, Text } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { round } from '@/lib/numbers';
import type { ChartPoint, ChartTick } from '@/lib/ranges';

const HEIGHT = 200;
const TOP = 10;
const BOTTOM = 26;
const LEFT = 44;
/** Keeps the first and last dots of a line away from the edges. */
const LINE_INSET = 12;
const MAX_BAR = 24;
const FONT = Platform.OS === 'web' ? 'system-ui' : undefined;

/** Round axis values that cover min to max in about four steps. */
function getScale(min: number, max: number) {
  const roughStep = Math.max((max - min) / 4, 0.1);
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const step = [1, 2, 5, 10].map((n) => n * magnitude).find((n) => n >= roughStep) ?? roughStep;
  const first = Math.floor(min / step);
  const last = Math.max(Math.ceil(max / step), first + 2);
  return Array.from({ length: last - first + 1 }, (_, i) => round((first + i) * step, 2));
}

function barPath(x: number, y: number, width: number, bottom: number) {
  const r = Math.min(4, width / 2, bottom - y);
  return `M${x},${bottom} V${y + r} Q${x},${y} ${x + r},${y} H${x + width - r} Q${x + width},${y} ${x + width},${y + r} V${bottom} Z`;
}

/** A line or bar chart with labelled axes. Tap or drag across it to read a value. */
export function Chart({
  kind,
  points,
  ticks,
  format,
  goal,
  summary,
}: {
  kind: 'line' | 'bar';
  points: ChartPoint[];
  ticks: ChartTick[];
  format: (value: number) => string;
  /** Drawn as a dashed line. */
  goal?: number;
  /** Read aloud by VoiceOver in place of the drawing. */
  summary: string;
}) {
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  const values = points.map((point) => point.value);
  if (goal !== undefined) values.push(goal);
  const scale =
    kind === 'bar'
      ? getScale(0, Math.max(...values, 1))
      : getScale(Math.min(...values), Math.max(...values));
  const low = scale[0];
  const high = scale[scale.length - 1];

  const inset = kind === 'line' ? LINE_INSET : 0;
  const plotWidth = Math.max(width - LEFT - inset * 2, 0);
  const bottom = HEIGHT - BOTTOM;
  const toX = (x: number) => LEFT + inset + x * plotWidth;
  const toY = (value: number) => TOP + (1 - (value - low) / (high - low)) * (bottom - TOP);
  const barWidth = Math.min(MAX_BAR, Math.max(plotWidth / points.length - 2, 2));

  // The range can change while a point is selected.
  const active = selected === null ? undefined : points[selected];

  function select(event: GestureResponderEvent) {
    const { locationX } = event.nativeEvent;
    let nearest = 0;
    points.forEach((point, i) => {
      if (Math.abs(toX(point.x) - locationX) < Math.abs(toX(points[nearest].x) - locationX)) {
        nearest = i;
      }
    });
    setSelected(nearest);
  }

  return (
    <View>
      <ThemedText themeColor={active ? 'text' : 'muted'} style={styles.caption}>
        {active ? `${active.label}: ${format(active.value)}` : 'Tap the chart to see a value'}
      </ThemedText>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={summary}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => points.length > 0}
        onResponderGrant={select}
        onResponderMove={select}
        style={styles.plot}>
        {width > 0 && (
          <View style={styles.passThrough}>
            <Svg width={width} height={HEIGHT}>
              {scale.map((value) => (
                <G key={value}>
                  <Line
                    x1={LEFT}
                    x2={width}
                    y1={toY(value)}
                    y2={toY(value)}
                    stroke={Colors.raised}
                    strokeWidth={1}
                  />
                  <Text
                    x={LEFT - 8}
                    y={toY(value) + 4}
                    fontSize={11}
                    fontFamily={FONT}
                    fill={Colors.muted}
                    textAnchor="end">
                    {value.toLocaleString()}
                  </Text>
                </G>
              ))}
              {ticks.map((tick) => (
                <Text
                  key={tick.x}
                  x={toX(tick.x)}
                  y={HEIGHT - 6}
                  fontSize={11}
                  fontFamily={FONT}
                  fill={Colors.muted}
                  textAnchor={kind === 'line' && tick.x === 1 ? 'end' : 'middle'}
                  dx={kind === 'line' && tick.x === 1 ? LINE_INSET : 0}>
                  {tick.label}
                </Text>
              ))}
              {goal !== undefined && (
                <Line
                  x1={LEFT}
                  x2={width}
                  y1={toY(goal)}
                  y2={toY(goal)}
                  stroke={Colors.muted}
                  strokeWidth={1}
                  strokeDasharray="4 4"
                />
              )}
              {kind === 'bar' &&
                points.map((point, i) =>
                  point.value > 0 ? (
                    <Path
                      key={point.x}
                      d={barPath(
                        toX(point.x) - barWidth / 2,
                        toY(point.value),
                        barWidth,
                        bottom
                      )}
                      fill={Colors.accent}
                      opacity={active && selected !== i ? 0.4 : 1}
                    />
                  ) : null
                )}
              {kind === 'line' && (
                <>
                  {active && (
                    <Line
                      x1={toX(active.x)}
                      x2={toX(active.x)}
                      y1={TOP}
                      y2={bottom}
                      stroke={Colors.muted}
                      strokeWidth={1}
                    />
                  )}
                  <Path
                    d={points
                      .map(({ x, value }, i) => `${i === 0 ? 'M' : 'L'}${toX(x)},${toY(value)}`)
                      .join(' ')}
                    stroke={Colors.accent}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    fill="none"
                  />
                  {points.map((point) =>
                    points.length <= 31 || point === active ? (
                      <Circle
                        key={point.x}
                        cx={toX(point.x)}
                        cy={toY(point.value)}
                        r={point === active ? 6 : 4}
                        fill={Colors.accent}
                        stroke={Colors.surface}
                        strokeWidth={2}
                      />
                    ) : null
                  )}
                </>
              )}
            </Svg>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  caption: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 8,
    fontVariant: ['tabular-nums'],
  },
  plot: {
    height: HEIGHT,
  },
  passThrough: {
    pointerEvents: 'none',
  },
});
