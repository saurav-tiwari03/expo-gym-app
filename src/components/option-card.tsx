import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, type IconName } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';

/** One answer in a list where only one can be picked. */
export function OptionCard({
  title,
  detail,
  icon,
  symbol,
  selected,
  onPress,
}: {
  title: string;
  detail?: string;
  icon?: IconName;
  /** A text character to show where there's no icon for it. */
  symbol?: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={detail ? `${title}, ${detail}` : title}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.card, selected && styles.cardSelected]}>
      {icon && <Icon name={icon} size={26} />}
      {symbol && <ThemedText style={styles.symbol}>{symbol}</ThemedText>}
      <View style={styles.text}>
        <ThemedText style={styles.title}>{title}</ThemedText>
        {detail && (
          <ThemedText type="small" themeColor="muted">
            {detail}
          </ThemedText>
        )}
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <View style={styles.dot} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 2,
    borderRadius: 16,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  cardSelected: {
    borderColor: Colors.accent,
  },
  symbol: {
    width: 26,
    fontSize: 26,
    lineHeight: 32,
    textAlign: 'center',
  },
  text: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: 600,
  },
  radio: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: 12,
    borderColor: Colors.muted,
  },
  radioSelected: {
    borderColor: Colors.accent,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.accent,
  },
});
