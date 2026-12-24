import { useEffect, type ReactNode } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Colors, Spacing } from '@/constants/theme';

/** Further down than a sheet is tall, so it starts and ends off screen. */
const HIDDEN = 520;
const SLIDE = { duration: 280, easing: Easing.out(Easing.cubic) };
/** Dragging this far, or flicking this fast, dismisses the sheet. */
const DISMISS_DISTANCE = 70;
const DISMISS_SPEED = 700;

/** Slides the sheet away, then runs `action`, or `onDismiss` without one. */
export type CloseSheet = (action?: () => void) => void;

/** A card that slides up from the bottom, over the tab bar, and stays above the keyboard. */
export function BottomSheet({
  onDismiss,
  children,
}: {
  /** Runs once the sheet is off screen after a drag, a tap beside it, or `close()`. */
  onDismiss: () => void;
  children: (close: CloseSheet) => ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, Spacing.three);
  const y = useSharedValue(HIDDEN);
  const lift = useSharedValue(0);
  const closing = useSharedValue(false);

  useEffect(() => {
    y.set(withTiming(0, SLIDE));
  }, [y]);

  useEffect(() => {
    const isIos = Platform.OS === 'ios';
    const shown = Keyboard.addListener(isIos ? 'keyboardWillShow' : 'keyboardDidShow', (event) => {
      // The padding for the home bar goes behind the keyboard, except for a normal gap.
      const height = event.endCoordinates.height - bottom + Spacing.three;
      lift.set(withTiming(Math.max(height, 0), { ...SLIDE, duration: event.duration || 250 }));
    });
    const hidden = Keyboard.addListener(isIos ? 'keyboardWillHide' : 'keyboardDidHide', (event) => {
      lift.set(withTiming(0, { ...SLIDE, duration: event?.duration || 250 }));
    });
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, [bottom, lift]);

  function close(action: () => void = onDismiss) {
    if (closing.get()) return;
    closing.set(true);
    Keyboard.dismiss();
    y.set(
      withTiming(HIDDEN, SLIDE, () => {
        'worklet';
        scheduleOnRN(action);
      })
    );
  }
  const dismiss = () => close();

  const drag = Gesture.Pan()
    .onUpdate((event) => {
      y.set(Math.max(event.translationY, 0));
    })
    .onEnd((event) => {
      if (event.translationY > DISMISS_DISTANCE || event.velocityY > DISMISS_SPEED) {
        scheduleOnRN(dismiss);
      } else {
        y.set(withTiming(0, SLIDE));
      }
    });

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(y.get(), [0, HIDDEN], [1, 0], 'clamp'),
  }));
  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: y.get() - lift.get() }],
  }));

  return (
    <GestureHandlerRootView
      accessibilityViewIsModal
      onAccessibilityEscape={dismiss}
      style={styles.overlay}>
      <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          onPress={dismiss}
          style={styles.backdrop}
        />
      </Animated.View>
      <GestureDetector gesture={drag}>
        <Animated.View style={[styles.card, { paddingBottom: bottom }, cardStyle]}>
          <View style={styles.handle} />
          {children(close)}
        </Animated.View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 10,
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
    backgroundColor: '#000000A6',
  },
  card: {
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 10,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.raised,
  },
});
