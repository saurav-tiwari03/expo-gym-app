import { useState } from 'react';
import { Keyboard } from 'react-native';

import { Button, Card, Field, Row } from '@/components/ui';
import { customFoods } from '@/lib/food-library';
import { parseNumber } from '@/lib/numbers';

const EMPTY = { name: '', serving: '', kcal: '', protein: '', carbs: '', fat: '', fibre: '' };

/** Saves a food of your own to the library. */
export function CustomFoodForm({ onSaved }: { onSaved: (name: string) => void }) {
  const [form, setForm] = useState(EMPTY);
  const kcal = parseNumber(form.kcal);
  const protein = parseNumber(form.protein, 0);
  const carbs = parseNumber(form.carbs, 0);
  const fat = parseNumber(form.fat, 0);
  const fibre = parseNumber(form.fibre, 0);
  const valid =
    form.name.trim() !== '' && [kcal, protein, carbs, fat, fibre].every((value) => value >= 0);

  const bind = (key: keyof typeof EMPTY) => ({
    value: form[key],
    onChangeText: (text: string) => setForm((current) => ({ ...current, [key]: text })),
  });

  function save() {
    const name = form.name.trim();
    customFoods.add({
      name,
      serving: form.serving.trim() || '1 serving',
      kcal,
      protein,
      carbs,
      fat,
      fibre,
    });
    setForm(EMPTY);
    Keyboard.dismiss();
    onSaved(name);
  }

  return (
    <Card>
      <Row>
        <Field label="Name" placeholder="Masala dosa" autoCapitalize="words" {...bind('name')} />
      </Row>
      <Row>
        <Field label="Serving" placeholder="1 piece" {...bind('serving')} />
        <Field label="Calories" placeholder="0" keyboardType="decimal-pad" {...bind('kcal')} />
      </Row>
      <Row>
        <Field label="Protein (g)" placeholder="0" keyboardType="decimal-pad" {...bind('protein')} />
        <Field label="Carbs (g)" placeholder="0" keyboardType="decimal-pad" {...bind('carbs')} />
      </Row>
      <Row>
        <Field label="Fat (g)" placeholder="0" keyboardType="decimal-pad" {...bind('fat')} />
        <Field label="Fibre (g)" placeholder="0" keyboardType="decimal-pad" {...bind('fibre')} />
      </Row>
      <Button label="Save food" disabled={!valid} onPress={save} />
    </Card>
  );
}
