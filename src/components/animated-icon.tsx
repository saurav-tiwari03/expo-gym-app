import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';

/** The same size and place as the still launch image in app.json, so the logo doesn't jump. */
const SIZE = 140;
const VIEW_BOX = '0 0 680 680';

const LIFT_MS = 260;
const LOWER_MS = 240;
const REP_MS = LIFT_MS + LOWER_MS;
const HOLD_MS = 1150;
const LEAVE_MS = 280;

/** Top left, top right, bottom left and bottom right corner, and which way each one moves out. */
const CORNERS = [
  { path: 'M13 15H202V49H47V208H13Z', x: -1, y: -1 },
  { path: 'M478 15H668V208H634V49H478Z', x: 1, y: -1 },
  { path: 'M13 472H47V631H202V665H13Z', x: -1, y: 1 },
  { path: 'M634 472H668V665H478V631H634Z', x: 1, y: 1 },
];

/** The logo does one rep when the app opens, then makes way for the first screen. */
export function AnimatedSplashOverlay() {
  const [visible, setVisible] = useState(true);
  // 0 at rest, 1 with the dumbbell at the top and the corners pushed out.
  const lift = useSharedValue(0);
  const glow = useSharedValue(0);
  const name = useSharedValue(0);
  const leave = useSharedValue(0);

  function play() {
    lift.set(
      withSequence(
        withTiming(1, { duration: LIFT_MS, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: LOWER_MS, easing: Easing.in(Easing.quad) })
      )
    );
    glow.set(withDelay(REP_MS, withTiming(1, { duration: 160 })));
    name.set(
      withDelay(REP_MS, withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) }))
    );
    leave.set(
      withDelay(
        HOLD_MS,
        withTiming(1, { duration: LEAVE_MS, easing: Easing.in(Easing.quad) }, () => {
          'worklet';
          scheduleOnRN(setVisible, false);
        })
      )
    );
  }

  const overlayStyle = useAnimatedStyle(() => ({ opacity: 1 - leave.get() }));
  const logoStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + leave.get() * 0.25 }] }));
  const dumbbellStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: lift.get() * -16 }],
  }));
  const nameStyle = useAnimatedStyle(() => ({
    opacity: name.get(),
    transform: [{ translateY: (1 - name.get()) * 10 }],
  }));

  if (!visible) return null;

  return (
    <Animated.View
      onLayout={() => {
        SplashScreen.hideAsync().finally(play);
      }}
      style={[styles.overlay, overlayStyle]}>
      <Animated.View style={[styles.logo, logoStyle]}>
        {CORNERS.map((corner) => (
          <Corner key={corner.path} {...corner} lift={lift} glow={glow} />
        ))}
        <Animated.View style={[StyleSheet.absoluteFill, dumbbellStyle]}>
          <Dumbbell />
        </Animated.View>
        <Animated.View style={[styles.name, nameStyle]}>
          <ThemedText style={styles.nameText}>Gym Tracker</ThemedText>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

/** White at first, then the accent color once the corners snap back in. */
function Corner({
  path,
  x,
  y,
  lift,
  glow,
}: (typeof CORNERS)[number] & { lift: SharedValue<number>; glow: SharedValue<number> }) {
  const moveStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x * lift.get() * 9 }, { translateY: y * lift.get() * 9 }],
  }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.get() }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, moveStyle]}>
      <Shape path={path} color="#FFFFFF" />
      <Animated.View style={[StyleSheet.absoluteFill, glowStyle]}>
        <Shape path={path} color={Colors.accent} />
      </Animated.View>
    </Animated.View>
  );
}

function Shape({ path, color }: { path: string; color: string }) {
  return (
    <Svg width={SIZE} height={SIZE} viewBox={VIEW_BOX}>
      <Path d={path} fill={color} />
    </Svg>
  );
}

function Dumbbell() {
  return (
    <View>
      <Svg width={SIZE} height={SIZE} viewBox={VIEW_BOX} fill="#FFFFFF">
        <Path d="M100 301V377H86A22 22 0 0 1 64 355V323A22 22 0 0 1 86 301Z" />
        <Path d="M162 245V437H140A24 24 0 0 1 116 413V269A24 24 0 0 1 140 245Z" />
        <Rect x={178} y={195} width={70} height={291} rx={22} />
        <Rect x={264} y={309} width={153} height={58} />
        <Rect x={433} y={196} width={70} height={289} rx={22} />
        <Path d="M519 244V436H541A24 24 0 0 0 565 412V268A24 24 0 0 0 541 244Z" />
        <Path d="M580 301V377H594A22 22 0 0 0 616 355V323A22 22 0 0 0 594 301Z" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#101010',
  },
  logo: {
    width: SIZE,
    height: SIZE,
  },
  // Below the logo without moving it off the center.
  name: {
    position: 'absolute',
    top: SIZE + 24,
    left: -60,
    right: -60,
    alignItems: 'center',
  },
  nameText: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: 700,
    color: '#FFFFFF',
  },
});
