import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { FoodRow } from '@/components/food-row';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Field, Heading, Icon, List, Row, Screen } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { APP_NAME } from '@/lib/app-name';
import { getLogTime } from '@/lib/dates';
import { useFoodBase, useMealParams } from '@/lib/food-flow';
import { getFoodPhoto } from '@/lib/food-photo';
import { CAMERA_DENIED } from '@/lib/get-photo';
import { analyseMeal, type Analysis, type FoundFood } from '@/lib/gemini';
import { getGeminiKey } from '@/lib/gemini-key';
import { count, parseNumber } from '@/lib/numbers';
import { foods, formatMacros, getTotals } from '@/lib/nutrition';

const PROBLEMS: Record<Exclude<Analysis['status'], 'found'>, string> = {
  nothing: 'No food found. Try a clearer photo, or describe what you ate.',
  'bad-key': 'Google didn’t accept your Gemini key. Check it in Settings.',
  limit: 'You’ve reached Gemini’s free limit for now. Try again later, or add the food by hand.',
  offline: 'No internet connection. Try again when you’re online.',
  failed: 'Gemini didn’t answer properly. Try again.',
};

type Item = FoundFood & { id: number };

/** Finds the foods in a photo and a description. Nothing is logged until you've checked them. */
export default function PhotoFoodScreen() {
  const base = useFoodBase();
  const params = useMealParams();
  const [hasKey, setHasKey] = useState(true);
  /** Base64 JPEG. It's only kept while this page is open. */
  const [photo, setPhoto] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [items, setItems] = useState<Item[] | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  /** Goes up with each request, so an answer to an older photo or text is ignored. */
  const request = useRef(0);

  useFocusEffect(
    useCallback(() => {
      getGeminiKey().then(
        (key) => setHasKey(key !== null),
        () => setHasKey(false)
      );
    }, [])
  );

  function startOver() {
    request.current += 1;
    setBusy(false);
    setItems(null);
    setOpen(null);
    setMessage('');
  }

  async function choose(from: 'camera' | 'library') {
    Keyboard.dismiss();
    try {
      const next = await getFoodPhoto(from);
      if (next === CAMERA_DENIED) {
        setMessage(`Allow the camera for ${APP_NAME} in the iPhone’s Settings, or choose a photo.`);
      } else if (next) {
        startOver();
        setPhoto(next);
      }
    } catch {
      setMessage('That photo couldn’t be opened. Try another.');
    }
  }

  async function analyse() {
    Keyboard.dismiss();
    startOver();
    const current = request.current;
    setBusy(true);
    const key = await getGeminiKey().catch(() => null);
    const result: Analysis = key
      ? await analyseMeal(key, description, photo ?? undefined)
      : { status: 'bad-key' };
    if (current !== request.current) return;
    setBusy(false);
    if (result.status === 'found') setItems(result.foods.map((food, id) => ({ ...food, id })));
    else setMessage(PROBLEMS[result.status]);
  }

  function addAll() {
    if (!items) return;
    const loggedAt = getLogTime(params.day);
    foods.add(...items.map(({ id, ...food }) => ({ ...food, meal: params.meal, loggedAt })));
    router.replace({ pathname: `${base}/meal`, params });
  }

  if (!hasKey) {
    return (
      <Screen>
        <Card>
          <Heading>Add food with a photo</Heading>
          <ThemedText themeColor="muted">
            Google’s Gemini can list the food in a photo with its calories. It needs a free key, once.
          </ThemedText>
          <Button
            label="Add your key"
            icon="arrow"
            onPress={() => router.push('/settings/gemini')}
          />
        </Card>
      </Screen>
    );
  }

  const totals = items && getTotals(items);
  return (
    <Screen>
      {photo && (
        <View>
          <Image
            source={{ uri: `data:image/jpeg;base64,${photo}` }}
            cachePolicy="none"
            accessibilityLabel="Your food"
            contentFit="cover"
            style={styles.photo}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Remove photo"
            onPress={() => {
              startOver();
              setPhoto(null);
            }}
            style={styles.remove}>
            <Icon name="close" size={14} />
          </Pressable>
        </View>
      )}
      <Row>
        <Button
          secondary
          label={photo ? 'Retake' : 'Take photo'}
          icon="camera"
          onPress={() => choose('camera')}
          style={styles.grow}
        />
        <Button
          secondary
          label="Choose"
          icon="photo"
          onPress={() => choose('library')}
          style={styles.grow}
        />
      </Row>
      <Card style={styles.describe}>
        <ThemedText type="small" themeColor="muted">
          What is it, and how much?
        </ThemedText>
        <TextInput
          accessibilityLabel="What is it, and how much?"
          value={description}
          onChangeText={setDescription}
          multiline
          maxLength={500}
          placeholder="2 rotis, 1 bowl dal, 100 g paneer"
          placeholderTextColor={Colors.muted}
          selectionColor={Colors.accent}
          style={styles.input}
        />
      </Card>
      <Button
        label={busy ? 'Looking at your food…' : items ? 'Analyse again' : 'Analyse'}
        secondary={items !== null}
        disabled={busy || (!photo && description.trim() === '')}
        onPress={analyse}
      />
      {busy && <ActivityIndicator color={Colors.accent} />}
      {message !== '' && <ThemedText accessibilityLiveRegion="polite">{message}</ThemedText>}

      {items && totals && items.length > 0 && (
        <>
          <Heading>Check before adding</Heading>
          <List>
            {items.map((item) => (
              <View key={item.id}>
                <FoodRow
                  food={item}
                  label="Edit"
                  onPress={() => setOpen(open === item.id ? null : item.id)}>
                  <Icon name={open === item.id ? 'chevronUp' : 'edit'} size={18} />
                </FoodRow>
                {open === item.id && (
                  <ItemEditor
                    item={item}
                    onSave={(next) => {
                      setItems(items.map((other) => (other.id === item.id ? next : other)));
                      setOpen(null);
                    }}
                    onRemove={() => {
                      const left = items.filter((other) => other.id !== item.id);
                      setItems(left.length > 0 ? left : null);
                      setOpen(null);
                    }}
                  />
                )}
              </View>
            ))}
          </List>
          <Card style={styles.total}>
            <Row style={styles.between}>
              <Heading>Total</Heading>
              <Heading>{totals.kcal.toLocaleString()} kcal</Heading>
            </Row>
            <ThemedText type="small" themeColor="muted">
              {formatMacros(totals)}
            </ThemedText>
          </Card>
          <Button
            label={`Add ${count(items.length, 'item')} to ${params.meal}`}
            icon="check"
            disabled={open !== null}
            onPress={addAll}
          />
          <ThemedText type="small" themeColor="muted">
            These are estimates. Tap a food to correct it. Your photo isn’t saved.
          </ThemedText>
        </>
      )}
    </Screen>
  );
}

const NUTRIENTS = [
  ['kcal', 'Calories'],
  ['protein', 'Protein (g)'],
  ['carbs', 'Carbs (g)'],
  ['fat', 'Fat (g)'],
  ['fibre', 'Fibre (g)'],
] as const;

function ItemEditor({
  item,
  onSave,
  onRemove,
}: {
  item: Item;
  onSave: (item: Item) => void;
  onRemove: () => void;
}) {
  const [form, setForm] = useState({
    name: item.name,
    serving: item.serving,
    kcal: String(item.kcal),
    protein: String(item.protein),
    carbs: String(item.carbs),
    fat: String(item.fat),
    fibre: String(item.fibre ?? 0),
  });
  const bind = (key: keyof typeof form) => ({
    value: form[key],
    onChangeText: (text: string) => setForm((current) => ({ ...current, [key]: text })),
  });
  const values = {
    kcal: parseNumber(form.kcal),
    protein: parseNumber(form.protein, 0),
    carbs: parseNumber(form.carbs, 0),
    fat: parseNumber(form.fat, 0),
    fibre: parseNumber(form.fibre, 0),
  };
  const valid = form.name.trim() !== '' && Object.values(values).every((value) => value >= 0);
  const field = ([key, label]: (typeof NUTRIENTS)[number]) => (
    <Field key={key} label={label} keyboardType="decimal-pad" selectTextOnFocus {...bind(key)} />
  );

  return (
    <View style={styles.editor}>
      <Row>
        <Field label="Name" {...bind('name')} />
        <Field label="Amount" {...bind('serving')} />
      </Row>
      <Row>{NUTRIENTS.slice(0, 2).map(field)}</Row>
      <Row>{NUTRIENTS.slice(2).map(field)}</Row>
      <Row>
        <Button secondary label="Remove" onPress={onRemove} style={styles.grow} />
        <Button
          label="Save"
          disabled={!valid}
          onPress={() => {
            Keyboard.dismiss();
            onSave({
              ...item,
              ...values,
              name: form.name.trim(),
              serving: form.serving.trim() || '1 serving',
            });
          }}
          style={styles.grow}
        />
      </Row>
    </View>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  between: {
    justifyContent: 'space-between',
  },
  photo: {
    width: '100%',
    height: 220,
    borderRadius: 20,
    backgroundColor: Colors.surface,
  },
  remove: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: Colors.surface,
  },
  describe: {
    gap: Spacing.two,
  },
  input: {
    minHeight: 72,
    padding: 0,
    fontSize: 17,
    lineHeight: 24,
    textAlignVertical: 'top',
    color: Colors.text,
  },
  editor: {
    gap: 12,
    paddingBottom: Spacing.three,
  },
  total: {
    gap: Spacing.one,
  },
});
