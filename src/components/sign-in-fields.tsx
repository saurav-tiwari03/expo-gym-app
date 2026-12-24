import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';

export function EmailField({
  value,
  onChangeText,
  invalid,
  ...input
}: Omit<TextInputProps, 'value' | 'onChangeText'> & {
  value: string;
  onChangeText: (text: string) => void;
  invalid: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.email, focused && styles.active, invalid && styles.invalid]}>
      <Icon name="email" color={focused ? 'accent' : 'muted'} />
      <TextInput
        accessibilityLabel="Email"
        placeholder="Your email"
        placeholderTextColor={Colors.muted}
        selectionColor={Colors.accent}
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        {...input}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.emailInput}
      />
      {value !== '' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear email"
          hitSlop={12}
          onPress={() => onChangeText('')}
          style={styles.clear}>
          <Icon name="close" size={12} color="muted" />
        </Pressable>
      )}
    </View>
  );
}

/** One box per digit. A single invisible input lies on top, so pasting and autofill still work. */
export function CodeField({
  length,
  value,
  onChange,
  invalid,
  busy,
}: {
  length: number;
  value: string;
  /** Only gets digits, at most `length` of them. */
  onChange: (code: string) => void;
  /** Turns the boxes red and shakes them. */
  invalid: boolean;
  busy: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const shift = useSharedValue(0);
  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: shift.get() }] }));

  useEffect(() => {
    if (!invalid) return;
    const move = (x: number) => withTiming(x, { duration: 55 });
    shift.set(withSequence(move(-9), move(9), move(-6), move(6), move(0)));
  }, [invalid, shift]);

  return (
    <Animated.View style={[styles.code, shake, busy && styles.busy]}>
      {Array.from({ length }, (_, index) => {
        const isActive = focused && !busy && index === Math.min(value.length, length - 1);
        return (
          <View
            key={index}
            style={[
              styles.box,
              index < value.length && styles.filled,
              isActive && styles.active,
              invalid && styles.invalid,
            ]}>
            {index < value.length ? <Digit value={value[index]} /> : isActive && <Caret />}
          </View>
        );
      })}
      <TextInput
        accessibilityLabel={`${length}-digit code`}
        value={value}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        autoFocus
        caretHidden
        selectionColor="transparent"
        style={styles.codeInput}
      />
    </Animated.View>
  );
}

/** Pops up into its box: grows a little past its size, then settles. */
function Digit({ value }: { value: string }) {
  const shown = useSharedValue(0);
  const pop = useAnimatedStyle(() => {
    const progress = shown.get();
    return {
      opacity: Math.min(progress * 2, 1),
      transform: [{ translateY: (1 - progress) * 16 }, { scale: 0.4 + progress * 0.6 }],
    };
  });
  useEffect(() => {
    shown.set(withSpring(1, { stiffness: 420, damping: 20, mass: 0.7 }));
  }, [shown]);
  return (
    <Animated.View style={pop}>
      <ThemedText style={styles.digit}>{value}</ThemedText>
    </Animated.View>
  );
}

function Caret() {
  const opacity = useSharedValue(1);
  const blink = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  useEffect(() => {
    const fade = (to: number) => withDelay(350, withTiming(to, { duration: 150 }));
    opacity.set(withRepeat(withSequence(fade(0), fade(1)), -1));
  }, [opacity]);
  return <Animated.View style={[styles.caret, blink]} />;
}

const styles = StyleSheet.create({
  email: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 60,
    paddingHorizontal: Spacing.three,
    borderWidth: 1.5,
    borderRadius: 18,
    borderCurve: 'continuous',
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  emailInput: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
    color: Colors.text,
    fontSize: 17,
    // Browsers draw their own focus ring otherwise.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  clear: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: Colors.raised,
  },
  code: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  busy: {
    opacity: 0.5,
  },
  box: {
    flex: 1,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: 16,
    borderCurve: 'continuous',
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  filled: {
    backgroundColor: Colors.raised,
  },
  active: {
    borderColor: Colors.accent,
  },
  invalid: {
    borderColor: Colors.danger,
  },
  digit: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: 700,
    fontVariant: ['tabular-nums'],
  },
  caret: {
    width: 2,
    height: 26,
    borderRadius: 1,
    backgroundColor: Colors.accent,
  },
  codeInput: {
    ...StyleSheet.absoluteFill,
    color: 'transparent',
    backgroundColor: 'transparent',
    // Small, so the hidden digits never scroll sideways.
    fontSize: 1,
    // Browsers draw their own focus ring otherwise.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});
