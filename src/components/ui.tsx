import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Children, type PropsWithChildren, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import {
  BottomTabInset,
  Colors,
  MaxContentWidth,
  Spacing,
  type ThemeColor,
} from '@/constants/theme';

export const ICONS = {
  add: { ios: 'plus', android: 'add', web: 'add' },
  addCircle: { ios: 'plus.circle', android: 'add_circle', web: 'add_circle' },
  appearance: { ios: 'paintpalette', android: 'palette', web: 'palette' },
  arrow: { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' },
  back: { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' },
  bell: { ios: 'bell', android: 'notifications', web: 'notifications' },
  breakfast: { ios: 'sunrise', android: 'wb_twilight', web: 'wb_twilight' },
  calendar: { ios: 'calendar', android: 'calendar_today', web: 'calendar_today' },
  camera: { ios: 'camera', android: 'photo_camera', web: 'photo_camera' },
  carbs: { ios: 'laurel.leading', android: 'grain', web: 'grain' },
  chart: { ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  chevron: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  chevronDown: { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' },
  chevronUp: { ios: 'chevron.up', android: 'expand_less', web: 'expand_less' },
  clock: { ios: 'clock', android: 'schedule', web: 'schedule' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  data: { ios: 'cylinder.split.1x2', android: 'database', web: 'database' },
  dinner: { ios: 'moon', android: 'bedtime', web: 'bedtime' },
  drag: { ios: 'line.3.horizontal', android: 'drag_handle', web: 'drag_handle' },
  dumbbell: { ios: 'dumbbell.fill', android: 'fitness_center', web: 'fitness_center' },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  email: { ios: 'envelope', android: 'mail', web: 'mail' },
  fibre: { ios: 'leaf', android: 'eco', web: 'eco' },
  flame: { ios: 'flame', android: 'local_fire_department', web: 'local_fire_department' },
  heart: { ios: 'heart', android: 'favorite', web: 'favorite' },
  layers: { ios: 'square.3.layers.3d', android: 'layers', web: 'layers' },
  lunch: { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' },
  minus: { ios: 'minus', android: 'remove', web: 'remove' },
  more: { ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' },
  person: { ios: 'person', android: 'person', web: 'person' },
  photo: { ios: 'photo', android: 'image', web: 'image' },
  play: { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' },
  protein: { ios: 'fish', android: 'set_meal', web: 'set_meal' },
  ruler: { ios: 'ruler', android: 'straighten', web: 'straighten' },
  scan: { ios: 'barcode.viewfinder', android: 'barcode_scanner', web: 'barcode_scanner' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  settings: { ios: 'gearshape', android: 'settings', web: 'settings' },
  snacks: { ios: 'carrot', android: 'nutrition', web: 'nutrition' },
  star: { ios: 'star', android: 'star', web: 'star' },
  starFilled: { ios: 'star.fill', android: 'star', web: 'star' },
  supplements: { ios: 'pills', android: 'pill', web: 'pill' },
  target: { ios: 'target', android: 'target', web: 'target' },
  trash: { ios: 'trash', android: 'delete', web: 'delete' },
  trend: {
    ios: 'chart.line.uptrend.xyaxis',
    android: 'trending_up',
    web: 'trending_up',
  },
  trophy: { ios: 'trophy.fill', android: 'emoji_events', web: 'emoji_events' },
  water: { ios: 'drop', android: 'water_drop', web: 'water_drop' },
  weight: { ios: 'scalemass', android: 'monitor_weight', web: 'monitor_weight' },
} as const satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  size = 20,
  color = 'text',
}: {
  name: IconName;
  size?: number;
  color?: ThemeColor;
}) {
  return <SymbolView name={ICONS[name]} size={size} tintColor={Colors[color]} />;
}

/** A dark rounded square with an icon in it. */
export function IconTile({ name, size = 44 }: { name: IconName; size?: number }) {
  return (
    <View style={[styles.tile, { width: size, height: size }]}>
      <Icon name={name} size={size * 0.5} />
    </View>
  );
}

/** An accent-colored square with a plan's first letter or an icon. */
export function Badge({
  letter,
  icon,
  size = 40,
  filled,
}: {
  letter?: string;
  icon?: IconName;
  size?: number;
  filled?: boolean;
}) {
  const color = filled ? 'onAccent' : 'accent';
  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size },
        { backgroundColor: filled ? Colors.accent : Colors.accentSoft },
      ]}>
      {icon ? (
        <Icon name={icon} size={size * 0.5} color={color} />
      ) : (
        <ThemedText themeColor={color} style={{ fontSize: size * 0.45, fontWeight: 700 }}>
          {letter?.trim().charAt(0).toUpperCase() || '?'}
        </ThemedText>
      )}
    </View>
  );
}

/** A scrolling screen. Tabs pass a `title`; screens with a navigation bar don't need one. */
export function Screen({
  title,
  eyebrow,
  subtitle,
  right,
  children,
}: PropsWithChildren<{
  title?: string;
  eyebrow?: string;
  subtitle?: string;
  right?: ReactNode;
}>) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, title !== undefined && styles.tabContent]}
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled">
      {title !== undefined && (
        <View style={styles.header}>
          <View style={styles.grow}>
            {eyebrow && (
              <ThemedText type="small" themeColor="muted" style={styles.eyebrow}>
                {eyebrow}
              </ThemedText>
            )}
            <ThemedText accessibilityRole="header" style={styles.title}>
              {title}
            </ThemedText>
            {subtitle && <ThemedText themeColor="muted">{subtitle}</ThemedText>}
          </View>
          {right}
        </View>
      )}
      {children}
    </ScrollView>
  );
}

export function Row({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.row, style]}>{children}</View>;
}

export function IconButton({
  name,
  label,
  onPress,
  color,
  filled,
}: {
  name: IconName;
  label: string;
  onPress: () => void;
  color?: ThemeColor;
  /** Adds a round background. */
  filled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        filled && styles.iconButtonFilled,
        pressed && styles.pressed,
      ]}>
      <Icon name={name} size={20} color={color} />
    </Pressable>
  );
}

/** A word to tap in a page's header. */
export function HeaderButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.headerButton,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <ThemedText themeColor="accent" numberOfLines={1} style={styles.buttonText}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

/** The pill switcher at the top of a screen. */
export function Segments<T extends string>({
  options,
  icons,
  value,
  onChange,
}: {
  options: readonly T[];
  icons?: Record<T, IconName>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.segments}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option)}
            style={[styles.segment, selected && styles.segmentSelected]}>
            {icons && (
              <Icon name={icons[option]} size={18} color={selected ? 'onAccent' : 'text'} />
            )}
            <ThemedText type="small" themeColor={selected ? 'onAccent' : 'text'}>
              {option}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A tappable list row. Put several in one `List`. */
export function LinkRow({
  icon,
  left,
  title,
  detail,
  value,
  onPress,
  iconColor = 'text',
  checked,
}: {
  icon?: IconName;
  /** Shown before the text instead of an icon. */
  left?: ReactNode;
  title: string;
  detail?: string;
  value?: string;
  onPress: () => void;
  iconColor?: ThemeColor;
  /** Makes the row a choice to tick instead of a link: a tick when true, a minus when false. */
  checked?: boolean;
}) {
  const isChoice = checked !== undefined;
  return (
    <Pressable
      accessibilityRole={isChoice ? 'checkbox' : 'button'}
      accessibilityState={isChoice ? { checked } : undefined}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      {isChoice ? (
        <View style={[styles.choice, checked && styles.choiceChecked]}>
          <Icon
            name={checked ? 'check' : 'minus'}
            size={24}
            color={checked ? 'onAccent' : 'muted'}
          />
        </View>
      ) : (
        left
      )}
      {icon && <Icon name={icon} size={22} color={iconColor} />}
      <View style={styles.grow}>
        <ThemedText style={styles.linkTitle}>{title}</ThemedText>
        {detail && (
          <ThemedText themeColor="muted" style={styles.linkDetail}>
            {detail}
          </ThemedText>
        )}
      </View>
      {value && (
        <ThemedText type="small" themeColor="muted">
          {value}
        </ThemedText>
      )}
      {!isChoice && <Icon name="chevron" size={14} color="muted" />}
    </Pressable>
  );
}

/** A card of rows with a line between them. */
export function List({ children }: { children: ReactNode }) {
  const rows = Children.toArray(children);
  return (
    <View style={[styles.card, styles.list]}>
      {rows.map((row, index) => (
        <View key={index} style={index > 0 && styles.listDivider}>
          {row}
        </View>
      ))}
    </View>
  );
}

/** Shown where a list would be when there is nothing in it yet. */
export function Empty({ children }: { children: ReactNode }) {
  return (
    <Card>
      <ThemedText themeColor="muted">{children}</ThemedText>
    </Card>
  );
}

export function Card({
  children,
  style,
  onPress,
  accessibilityLabel,
}: PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
}>) {
  if (!onPress) return <View style={[styles.card, style]}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.card, style, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  return <ThemedText style={styles.heading}>{children}</ThemedText>;
}

export function Chip({
  label,
  selected,
  onPress,
  grow,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  grow?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, grow && styles.grow, selected && styles.chipSelected]}>
      <ThemedText type="small" themeColor={selected ? 'onAccent' : 'text'}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

/** One line of chips that scrolls to the edges of the card around it. */
export function ChipScroll({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.chipScroll}
      contentContainerStyle={styles.chipScrollContent}>
      {children}
    </ScrollView>
  );
}

export function Button({
  label,
  onPress,
  disabled,
  secondary,
  icon,
  style,
}: {
  label: string;
  /** Shown after the label. */
  icon?: IconName;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.buttonSecondary,
        style,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <ThemedText themeColor={secondary ? 'text' : 'onAccent'} style={styles.buttonText}>
        {label}
      </ThemedText>
      {icon && <Icon name={icon} size={16} color={secondary ? 'text' : 'onAccent'} />}
    </Pressable>
  );
}

export function Field({ label, ...input }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <ThemedText type="small" themeColor="muted">
        {label}
      </ThemedText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={Colors.muted}
        selectionColor={Colors.accent}
        {...input}
        style={styles.input}
      />
    </View>
  );
}

/** A saved entry with a delete button. With `onPress`, tapping the rest of it does something too. */
export function EntryRow({
  left,
  title,
  detail,
  onPress,
  onDelete,
}: {
  /** Shown before the text. */
  left?: ReactNode;
  title: string;
  detail?: string;
  onPress?: () => void;
  onDelete: () => void;
}) {
  return (
    <View style={styles.entry}>
      {left}
      <Pressable
        accessibilityRole={onPress && 'button'}
        accessibilityLabel={onPress && `Edit ${title}${detail ? `, ${detail}` : ''}`}
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => [styles.grow, pressed && styles.pressed]}>
        <ThemedText style={styles.tabular}>{title}</ThemedText>
        {detail && (
          <ThemedText type="small" themeColor="muted">
            {detail}
          </ThemedText>
        )}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete ${title}`}
        onPress={onDelete}
        style={styles.delete}>
        <Icon name="close" size={14} color="muted" />
      </Pressable>
    </View>
  );
}

export function ProgressBar({ value, color = 'accent' }: { value: number; color?: ThemeColor }) {
  const width = `${Math.min(Math.max(value, 0), 1) * 100}%` as const;
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width, backgroundColor: Colors[color] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: Colors.raised,
  },
  screen: {
    backgroundColor: Colors.background,
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.three,
    // iOS insets the content for the status bar and tab bar by itself.
    paddingTop: Spacing.two,
    paddingBottom: Platform.select({ ios: Spacing.four, default: BottomTabInset + Spacing.six }),
    gap: 12,
  },
  tabContent: {
    paddingTop: Platform.select({ ios: Spacing.two, default: Spacing.five }),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  choice: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: Colors.raised,
  },
  choiceChecked: {
    backgroundColor: Colors.accent,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerButton: {
    minWidth: 72,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
  iconButtonFilled: {
    borderRadius: 22,
    backgroundColor: Colors.surface,
  },
  segments: {
    flexDirection: 'row',
    borderRadius: 12,
    backgroundColor: Colors.surface,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.two,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  segmentSelected: {
    backgroundColor: Colors.accent,
  },
  list: {
    paddingVertical: Spacing.one,
    gap: 0,
  },
  listDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.raised,
  },
  link: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
  },
  linkTitle: {
    lineHeight: 21,
    fontWeight: 600,
  },
  linkDetail: {
    fontSize: 13,
    lineHeight: 18,
  },
  header: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.one,
    paddingBottom: Spacing.one,
  },
  eyebrow: {
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  title: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: 700,
  },
  card: {
    padding: Spacing.three,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    gap: Spacing.three,
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.4,
  },
  heading: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: 700,
  },
  chip: {
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    borderRadius: 20,
    backgroundColor: Colors.raised,
  },
  chipSelected: {
    backgroundColor: Colors.accent,
  },
  chipScroll: {
    marginHorizontal: -Spacing.three,
    flexGrow: 0,
  },
  chipScrollContent: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  grow: {
    flex: 1,
  },
  button: {
    minHeight: 50,
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    borderRadius: 14,
    backgroundColor: Colors.accent,
  },
  buttonSecondary: {
    backgroundColor: Colors.raised,
  },
  buttonText: {
    fontWeight: 700,
  },
  field: {
    flex: 1,
    gap: Spacing.one,
  },
  input: {
    minHeight: 48,
    minWidth: 0,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 12,
    borderColor: Colors.raised,
    backgroundColor: Colors.background,
    color: Colors.text,
    fontSize: 17,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 48,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  delete: {
    width: 44,
    height: 44,
    marginRight: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    height: 6,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: Colors.raised,
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});
