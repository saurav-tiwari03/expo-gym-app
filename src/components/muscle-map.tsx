import { StyleSheet, View } from 'react-native';
import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';

import { Colors } from '@/constants/theme';
import type { Muscle } from '@/lib/exercises';

const HIGHLIGHT = '#FF6B57';

/** Each shape is drawn on both sides of the body: [distance from center, y, radius x, radius y]. */
type Shape = [number, number, number, number];
const FRONT: Partial<Record<Muscle, Shape>> = {
  Shoulders: [23, 42, 8, 7],
  Chest: [9.5, 51, 9, 7.5],
  Biceps: [29, 59, 4.5, 9],
  Abs: [4, 75, 4, 13],
  Forearms: [31, 87, 3.5, 12],
  Quads: [10, 126, 7, 18],
};
const BACK: Partial<Record<Muscle, Shape>> = {
  Shoulders: [23, 42, 8, 7],
  Back: [9, 61, 9, 18],
  Triceps: [29, 59, 4.5, 9],
  Glutes: [8.5, 99, 8, 8],
  Hamstrings: [10, 130, 7, 16],
  Calves: [10, 165, 5.5, 13],
};

function Body({
  x,
  muscles,
  active,
}: {
  x: number;
  muscles: typeof FRONT;
  active: Muscle[];
}) {
  return (
    <G x={x}>
      <G fill={Colors.raised}>
        <Ellipse cx={0} cy={16} rx={9} ry={11} />
        <Rect x={-5} y={24} width={10} height={12} />
        <Path d="M-23,37 Q0,29 23,37 L16,92 L19,108 L-19,108 L-16,92 Z" />
        {[-1, 1].map((side) => (
          <G key={side}>
            <Rect x={side * 29 - 5.5} y={38} width={11} height={36} rx={5.5} />
            <Rect x={side * 31 - 4.5} y={72} width={9} height={34} rx={4.5} />
            <Rect x={side * 10 - 8.5} y={102} width={17} height={50} rx={8} />
            <Rect x={side * 10 - 6.5} y={146} width={13} height={46} rx={6} />
          </G>
        ))}
      </G>
      {Object.entries(muscles).map(([muscle, [dx, cy, rx, ry]]) =>
        [-1, 1].map((side) => (
          <Ellipse
            key={`${muscle}${side}`}
            cx={side * dx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill={active.includes(muscle as Muscle) ? HIGHLIGHT : Colors.muted}
            opacity={active.includes(muscle as Muscle) ? 1 : 0.35}
          />
        ))
      )}
    </G>
  );
}

/** Close-up of one muscle, for lists. */
export function MuscleThumb({ muscle }: { muscle: Muscle | undefined }) {
  const muscles = muscle && muscle in BACK && !(muscle in FRONT) ? BACK : FRONT;
  const y = muscle ? (muscles[muscle]?.[1] ?? 60) : 60;
  // Keep the crop inside the body, which is about 190 high.
  const top = Math.min(Math.max(y - 40, 0), 116);
  return (
    <View style={styles.thumb}>
      <Svg width={56} height={56} viewBox={`0 ${top} 80 80`}>
        <Body x={40} muscles={muscles} active={muscle ? [muscle] : []} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  thumb: {
    width: 56,
    height: 56,
    alignItems: 'center',
    overflow: 'hidden',
    borderRadius: 10,
    backgroundColor: Colors.background,
  },
});

/** Front and back view of the body with the trained muscles lit up. */
export function MuscleMap({ muscles, height }: { muscles: Muscle[]; height: number }) {
  return (
    <Svg
      width={height}
      height={height}
      viewBox="0 0 196 196"
      accessibilityLabel={muscles.length > 0 ? `Body with ${muscles.join(', ')} highlighted` : 'Body'}>
      <Body x={50} muscles={FRONT} active={muscles} />
      <Body x={146} muscles={BACK} active={muscles} />
    </Svg>
  );
}
