import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';

const MOVE = { duration: 180, easing: Easing.out(Easing.cubic) };

type Heights = Record<string, number>;

/** How far down a row starts when the rows are stacked in this order. */
function getTop(order: string[], heights: Heights, item: string) {
  'worklet';
  let top = 0;
  for (const other of order) {
    if (other === item) break;
    top += heights[other] ?? 0;
  }
  return top;
}

/** The order with `item` where its row is now: past every row whose middle it has crossed. */
function placeAt(order: string[], heights: Heights, item: string, itemTop: number) {
  'worklet';
  const others = order.filter((other) => other !== item);
  let index = 0;
  let top = 0;
  for (const other of others) {
    const height = heights[other] ?? 0;
    if (itemTop <= top + height / 2) break;
    top += height;
    index += 1;
  }
  return [...others.slice(0, index), item, ...others.slice(index)];
}

/** Rows with a handle to drag them into another order. Every item must be different. */
export function SortableList({
  items,
  renderItem,
  onReorder,
}: {
  items: string[];
  renderItem: (item: string) => ReactNode;
  onReorder: (items: string[]) => void;
}) {
  // Rows keep their place in the layout and only move by transform. Changing both when a row is
  // dropped would make it jump for a frame.
  const [laidOut, setLaidOut] = useState(items);
  if (laidOut.length !== items.length || laidOut.some((item) => !items.includes(item))) {
    setLaidOut([
      ...laidOut.filter((item) => items.includes(item)),
      ...items.filter((item) => !laidOut.includes(item)),
    ]);
  }

  const measured = useRef<Heights>({});
  const heights = useSharedValue<Heights>({});
  const order = useSharedValue(items);
  const dragged = useSharedValue<string | null>(null);
  const dragTop = useSharedValue(0);

  // Only after adding or removing: a drag has already set the order itself.
  const latest = useRef(items);
  useLayoutEffect(() => {
    latest.current = items;
  }, [items]);
  useLayoutEffect(() => {
    order.set(latest.current);
  }, [laidOut, order]);

  function measure(item: string, height: number) {
    measured.current[item] = height;
    heights.set({ ...measured.current });
  }

  function save(next: string[]) {
    if (next.some((item, index) => item !== items[index])) onReorder(next);
  }

  /** For VoiceOver, which can't drag. */
  function step(item: string, by: 1 | -1) {
    const from = items.indexOf(item);
    const to = from + by;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    next.splice(from, 1);
    next.splice(to, 0, item);
    order.set(next);
    onReorder(next);
  }

  return (
    <GestureHandlerRootView style={styles.list}>
      {laidOut.map((item) => (
        <SortableRow
          key={item}
          item={item}
          laidOut={laidOut}
          heights={heights}
          order={order}
          dragged={dragged}
          dragTop={dragTop}
          canMove={items.length > 1}
          onMeasure={(height) => measure(item, height)}
          onDrop={save}
          onStep={(by) => step(item, by)}>
          {renderItem(item)}
        </SortableRow>
      ))}
    </GestureHandlerRootView>
  );
}

function SortableRow({
  item,
  laidOut,
  heights,
  order,
  dragged,
  dragTop,
  canMove,
  onMeasure,
  onDrop,
  onStep,
  children,
}: {
  item: string;
  laidOut: string[];
  heights: SharedValue<Heights>;
  order: SharedValue<string[]>;
  dragged: SharedValue<string | null>;
  dragTop: SharedValue<number>;
  canMove: boolean;
  onMeasure: (height: number) => void;
  onDrop: (order: string[]) => void;
  onStep: (by: 1 | -1) => void;
  children: ReactNode;
}) {
  const startTop = useSharedValue(0);

  const drag = Gesture.Pan()
    .enabled(canMove)
    .minDistance(0)
    .maxPointers(1)
    .onStart(() => {
      // Another row is still being dragged or dropped.
      if (dragged.get() !== null && dragged.get() !== item) return;
      const top = dragged.get() === item ? dragTop.get() : getTop(order.get(), heights.get(), item);
      startTop.set(top);
      dragTop.set(top);
      dragged.set(item);
    })
    .onUpdate((event) => {
      if (dragged.get() !== item) return;
      const all = heights.get();
      const total = order.get().reduce((sum, other) => sum + (all[other] ?? 0), 0);
      const lowest = total - (all[item] ?? 0);
      const top = Math.min(Math.max(startTop.get() + event.translationY, 0), lowest);
      dragTop.set(top);
      const next = placeAt(order.get(), all, item, top);
      if (next.indexOf(item) !== order.get().indexOf(item)) order.set(next);
    })
    .onFinalize(() => {
      if (dragged.get() !== item) return;
      const final = order.get();
      scheduleOnRN(onDrop, final);
      dragTop.set(
        withTiming(getTop(final, heights.get(), item), MOVE, (finished) => {
          'worklet';
          if (finished) dragged.set(null);
        })
      );
    });

  const rowStyle = useAnimatedStyle(() => {
    const base = getTop(laidOut, heights.get(), item);
    if (dragged.get() === item) {
      return {
        zIndex: 1,
        backgroundColor: Colors.raised,
        transform: [{ translateY: dragTop.get() - base }],
      };
    }
    const offset = getTop(order.get(), heights.get(), item) - base;
    return {
      zIndex: 0,
      backgroundColor: 'transparent',
      transform: [{ translateY: dragged.get() === null ? offset : withTiming(offset, MOVE) }],
    };
  });

  return (
    <Animated.View
      onLayout={(event) => onMeasure(event.nativeEvent.layout.height)}
      style={[styles.row, rowStyle]}>
      {canMove && (
        <GestureDetector gesture={drag}>
          <View
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={`Move ${item}`}
            accessibilityHint="Swipe up or down to change its place"
            accessibilityActions={[
              { name: 'increment', label: 'Move up' },
              { name: 'decrement', label: 'Move down' },
            ]}
            onAccessibilityAction={({ nativeEvent }) =>
              onStep(nativeEvent.actionName === 'increment' ? -1 : 1)
            }
            style={styles.handle}>
            <Icon name="drag" size={18} color="muted" />
          </View>
        </GestureDetector>
      )}
      <View style={styles.content}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  list: {
    // The default fills the screen, which a list inside a card must not do.
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    marginHorizontal: -Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: Spacing.two,
    borderRadius: 14,
  },
  handle: {
    width: 44,
    height: 56,
    marginLeft: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
});
