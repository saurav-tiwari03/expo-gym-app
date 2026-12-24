import { useEffect, useRef, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { round } from '@/lib/numbers';

/** Space between two 0.1 marks. */
const TICK = 10;
const UNIT = TICK * 10;
const HEIGHT = 120;
/** Whole numbers drawn on each side of the current one. */
const NEARBY = 6;

/** Slide sideways to pick a number with one decimal. `min` and `max` are whole numbers. */
export function Ruler({
  label,
  unit,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const [width, setWidth] = useState(0);
  return (
    <View>
      <View style={styles.readout}>
        <ThemedText style={styles.value}>{value.toFixed(1)}</ThemedText>
        <ThemedText style={styles.unit}>{unit}</ThemedText>
      </View>
      <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={styles.ruler}>
        {width > 0 && (
          <Scale
            width={width}
            label={label}
            unit={unit}
            value={value}
            min={min}
            max={max}
            onChange={onChange}
          />
        )}
      </View>
    </View>
  );
}

function Scale({
  width,
  label,
  unit,
  value,
  min,
  max,
  onChange,
}: {
  width: number;
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const ref = useRef<ScrollViewInstance>(null);
  const [initialOffset] = useState({ x: Math.round((value - min) * UNIT), y: 0 });

  useEffect(() => {
    // Browsers ignore contentOffset.
    if (Platform.OS === 'web') ref.current?.scrollTo({ x: initialOffset.x, animated: false });
  }, [initialOffset]);

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const position = min + Math.round(event.nativeEvent.contentOffset.x / TICK) / 10;
    const next = round(Math.min(max, Math.max(min, position)), 1);
    if (next !== value) onChange(next);
  }

  const first = Math.max(min, Math.floor(value) - NEARBY);
  const last = Math.min(max, Math.floor(value) + NEARBY);
  const numbers = Array.from({ length: last - first + 1 }, (_, i) => first + i);

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: `${value} ${unit}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) => {
        const next = value + (nativeEvent.actionName === 'increment' ? 0.5 : -0.5);
        ref.current?.scrollTo({ x: (next - min) * UNIT, animated: true });
      }}>
      <ScrollView
        ref={ref}
        horizontal
        contentOffset={initialOffset}
        showsHorizontalScrollIndicator={false}
        snapToInterval={TICK}
        decelerationRate="fast"
        scrollEventThrottle={16}
        onScroll={handleScroll}>
        <View style={{ width: (max - min) * UNIT + width, height: HEIGHT }}>
          {numbers.map((number) => (
            <View key={number} style={[styles.number, { left: width / 2 + (number - min) * UNIT }]}>
              <ThemedText style={styles.numberText}>{number}</ThemedText>
              {Array.from({ length: number === max ? 1 : 10 }, (_, i) => (
                <View
                  key={i}
                  style={[styles.tick, i === 0 && styles.tickLong, { left: i * TICK - 0.5 }]}
                />
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
      <Svg width={width} height={HEIGHT} style={styles.fade}>
        <Defs>
          <LinearGradient id="ruler-fade" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={Colors.background} stopOpacity={1} />
            <Stop offset="0.3" stopColor={Colors.background} stopOpacity={0} />
            <Stop offset="0.7" stopColor={Colors.background} stopOpacity={0} />
            <Stop offset="1" stopColor={Colors.background} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width={width} height={HEIGHT} fill="url(#ruler-fade)" />
      </Svg>
      <View style={[styles.needle, { left: width / 2 - 1 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  readout: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 20,
  },
  value: {
    fontSize: 64,
    lineHeight: 76,
    fontWeight: 700,
    fontVariant: ['tabular-nums'],
  },
  unit: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: 600,
  },
  ruler: {
    height: HEIGHT,
  },
  number: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  numberText: {
    position: 'absolute',
    top: 34,
    left: -30,
    width: 60,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  tick: {
    position: 'absolute',
    bottom: 6,
    width: 1,
    height: 18,
    backgroundColor: Colors.muted,
  },
  tickLong: {
    height: 36,
    backgroundColor: Colors.text,
  },
  fade: {
    position: 'absolute',
    left: 0,
    top: 0,
    pointerEvents: 'none',
  },
  needle: {
    position: 'absolute',
    // Starts under the numbers so it doesn't cross them out.
    top: 64,
    bottom: 0,
    width: 2,
    borderRadius: 1,
    backgroundColor: Colors.accent,
    pointerEvents: 'none',
  },
});
