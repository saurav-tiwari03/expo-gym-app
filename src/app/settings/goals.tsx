import { NumberField } from '@/components/number-field';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Heading, Row, Screen } from '@/components/ui';
import { settings } from '@/lib/settings';
import { weights } from '@/lib/weight';

export default function GoalsScreen() {
  const goals = settings.useValue();
  const latest = weights.useAll().at(-1);
  const macroKcal = goals.protein * 4 + goals.carbs * 4 + goals.fat * 9;

  return (
    <Screen>
      <Card>
        <Heading>Nutrition, per day</Heading>
        <Row>
          <NumberField
            label="Calories (kcal)"
            value={goals.kcal}
            min={500}
            max={10000}
            onChange={(kcal) => settings.update({ kcal })}
          />
        </Row>
        <Row>
          <NumberField
            label="Protein (g)"
            value={goals.protein}
            min={1}
            max={1000}
            onChange={(protein) => settings.update({ protein })}
          />
          <NumberField
            label="Carbs (g)"
            value={goals.carbs}
            min={1}
            max={1500}
            onChange={(carbs) => settings.update({ carbs })}
          />
          <NumberField
            label="Fat (g)"
            value={goals.fat}
            min={1}
            max={500}
            onChange={(fat) => settings.update({ fat })}
          />
        </Row>
        <ThemedText type="small" themeColor="muted">
          These macros add up to {Math.round(macroKcal).toLocaleString()} kcal.
        </ThemedText>
        <Row>
          <NumberField
            label="Fibre (g)"
            value={goals.fibre}
            min={1}
            max={200}
            onChange={(fibre) => settings.update({ fibre })}
          />
          <NumberField
            label="Water (L)"
            value={goals.waterMl / 1000}
            min={0.25}
            max={15}
            onChange={(litres) => settings.update({ waterMl: Math.round(litres * 1000) })}
          />
        </Row>
      </Card>
      <Card>
        <Heading>Body weight</Heading>
        {goals.targetKg === null ? (
          <Button
            secondary
            label="Set a target weight"
            onPress={() => settings.update({ targetKg: latest?.kg ?? 70 })}
          />
        ) : (
          <>
            <Row>
              <NumberField
                label="Target (kg)"
                value={goals.targetKg}
                min={20}
                max={400}
                onChange={(targetKg) => settings.update({ targetKg })}
              />
            </Row>
            <Button
              secondary
              label="Remove target"
              onPress={() => settings.update({ targetKg: null })}
            />
          </>
        )}
      </Card>
      <Card>
        <Heading>Steps</Heading>
        <Row>
          <NumberField
            label="Steps a day"
            value={goals.stepGoal}
            min={100}
            max={100_000}
            onChange={(steps) => settings.update({ stepGoal: Math.round(steps) })}
          />
        </Row>
      </Card>
      <Card>
        <Heading>Workout</Heading>
        <Row>
          <NumberField
            label="Rest between sets (seconds)"
            value={goals.restSeconds}
            min={10}
            max={900}
            onChange={(seconds) => settings.update({ restSeconds: Math.round(seconds) })}
          />
        </Row>
      </Card>
      <ThemedText type="small" themeColor="muted">
        Changes are saved as you type.
      </ThemedText>
    </Screen>
  );
}
