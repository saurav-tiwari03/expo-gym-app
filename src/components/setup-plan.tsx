import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { StatRow } from '@/components/stat-row';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui';
import { round } from '@/lib/numbers';
import { getPlan, type CompleteProfile } from '@/lib/plan';

export function SetupPlan({ profile }: { profile: CompleteProfile }) {
  const [now] = useState(() => new Date());
  const plan = getPlan(profile, now);

  return (
    <>
      <Card>
        <View>
          <ThemedText type="small" themeColor="muted">
            Eat each day
          </ThemedText>
          <ThemedText themeColor="accent" style={styles.kcal}>
            {plan.kcal.toLocaleString()} kcal
          </ThemedText>
        </View>
        <StatRow
          stats={[
            { label: 'Protein', value: `${plan.protein} g` },
            { label: 'Carbs', value: `${plan.carbs} g` },
            { label: 'Fat', value: `${plan.fat} g` },
          ]}
        />
        {plan.noDeficit && (
          <ThemedText type="small" themeColor="muted">
            {plan.noDeficit === 'under 18'
              ? 'You’re under 18, so this keeps your weight steady instead of cutting calories. Talk to a doctor before dieting.'
              : 'Your weight is already at the low end of the healthy range, so this keeps it steady.'}
          </ThemedText>
        )}
      </Card>
      <Card>
        <StatRow
          stats={[
            { label: 'Fibre a day', value: `${plan.fibre} g` },
            { label: 'Water a day', value: `${round(plan.waterMl / 1000, 2)} L` },
            ...(profile.targetKg !== null && !plan.noDeficit
              ? [{ label: 'Target weight', value: `${profile.targetKg} kg` }]
              : []),
          ]}
        />
      </Card>
      <ThemedText type="small" themeColor="muted">
        These are estimates, not medical advice. You can change every number in Settings.
      </ThemedText>
    </>
  );
}

const styles = StyleSheet.create({
  kcal: {
    fontSize: 36,
    lineHeight: 46,
    fontWeight: 700,
  },
});
