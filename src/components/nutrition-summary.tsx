import { StyleSheet, View } from 'react-native';

import { ProgressRing } from '@/components/progress-ring';
import { ThemedText } from '@/components/themed-text';
import { ProgressBar, Row } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { getTotals, type Food } from '@/lib/nutrition';
import { settings } from '@/lib/settings';

/** The calorie ring with protein, carbs, fat and optionally fibre next to it. */
export function NutritionSummary({ items, showFibre }: { items: Food[]; showFibre?: boolean }) {
  const goals = settings.useValue();
  const totals = getTotals(items);
  const macros = [
    { label: 'Protein', value: totals.protein, goal: goals.protein, color: 'protein' },
    { label: 'Carbs', value: totals.carbs, goal: goals.carbs, color: 'carbs' },
    { label: 'Fats', value: totals.fat, goal: goals.fat, color: 'fat' },
    ...(showFibre
      ? [{ label: 'Fibre', value: totals.fibre ?? 0, goal: goals.fibre, color: 'fibre' } as const]
      : []),
  ] as const;

  return (
    <Row style={styles.row}>
      <ProgressRing value={totals.kcal / goals.kcal} size={132}>
        <ThemedText style={styles.kcal}>{totals.kcal.toLocaleString()}</ThemedText>
        <ThemedText themeColor="muted" style={styles.small}>
          / {goals.kcal.toLocaleString()} kcal
        </ThemedText>
      </ProgressRing>
      <View style={styles.macros}>
        {macros.map(({ label, value, goal, color }) => (
          <View key={label} style={styles.macro}>
            <Row style={styles.between}>
              <ThemedText style={styles.label}>{label}</ThemedText>
              <ThemedText style={styles.label}>
                {value}
                <ThemedText themeColor="muted" style={styles.label}>
                  {' '}
                  / {goal} g
                </ThemedText>
              </ThemedText>
            </Row>
            <ProgressBar value={value / goal} color={color} />
          </View>
        ))}
      </View>
    </Row>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 20,
  },
  kcal: {
    fontSize: 27,
    lineHeight: 33,
    fontWeight: 700,
    fontVariant: ['tabular-nums'],
  },
  small: {
    fontSize: 12,
    lineHeight: 17,
  },
  macros: {
    flex: 1,
    gap: 14,
  },
  macro: {
    gap: 6,
  },
  between: {
    justifyContent: 'space-between',
    gap: Spacing.one,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    fontVariant: ['tabular-nums'],
  },
});
