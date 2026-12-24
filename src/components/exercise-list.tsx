import { useState } from 'react';
import { Keyboard } from 'react-native';

import { ExerciseThumb } from '@/components/exercise-picture';
import { MuscleChips } from '@/components/muscle-chips';
import { Button, Card, Empty, Field, Heading, LinkRow, List, Row } from '@/components/ui';
import {
  EXERCISES,
  findBuiltIn,
  getBodyPart,
  OTHER_EXERCISES,
  setOwnMuscle,
  useFindExercise,
  type Exercise,
} from '@/lib/exercises';
import { workoutSets } from '@/lib/workouts';

const toOption = ({ name, muscle, kind }: Exercise) => ({
  name,
  detail: `${muscle} · ${kind}`,
  search: `${name} ${muscle} ${getBodyPart(muscle)} ${kind}`,
});

/** Searchable list of every exercise, including ones you typed in yourself. */
export function ExerciseList({
  onPick,
  exclude = [],
  allowNew,
  selected,
}: {
  onPick: (name: string) => void;
  exclude?: string[];
  /** Offers to use the search text as a new exercise. */
  allowNew?: boolean;
  /** Shows a tick or a minus instead of pictures. `onPick` then turns a name on or off. */
  selected?: string[];
}) {
  const [search, setSearch] = useState('');
  /** A new exercise waiting for its muscle. */
  const [naming, setNaming] = useState<string | null>(null);
  const find = useFindExercise();
  const logged = workoutSets.useAll().map((set) => set.exercise);
  const known = [...EXERCISES, ...OTHER_EXERCISES].map((exercise) => exercise.name);
  const own = [...new Set(logged)].filter((name) => !known.includes(name));
  const query = search.trim().toLowerCase();
  function toOwn(name: string) {
    const muscle = find(name)?.muscle;
    const detail = muscle ? `${muscle} · Your exercise` : 'Your exercise';
    return { name, detail, search: `${name} ${detail} ${muscle ? getBodyPart(muscle) : ''}` };
  }
  const base = [
    ...EXERCISES.map(toOption),
    ...own.map(toOwn),
    ...(query ? OTHER_EXERCISES.map(toOption) : []),
  ];
  // Ticked exercises stay in the list, even ones that only a search or typing brings up.
  const added = (selected ?? []).filter((name) => !base.some((option) => option.name === name));
  const all = [
    ...added.map((name) => {
      const exercise = findBuiltIn(name);
      return exercise ? toOption(exercise) : toOwn(name);
    }),
    ...base,
  ];

  const matches = all.filter(
    (option) => !exclude.includes(option.name) && option.search.toLowerCase().includes(query)
  );
  const canAdd =
    allowNew && query !== '' && !all.some(({ name }) => name.toLowerCase() === query);

  function pickTyped(name: string) {
    setNaming(null);
    onPick(name);
    if (selected) setSearch('');
  }

  if (naming !== null) {
    return (
      <Card>
        <Heading>Which muscle does {naming} work?</Heading>
        <MuscleChips
          onPick={(muscle) => {
            setOwnMuscle(naming, muscle);
            pickTyped(naming);
          }}
        />
        <Row>
          <Button
            secondary
            label="Back"
            onPress={() => setNaming(null)}
            style={{ flex: 1 }}
          />
          <Button
            secondary
            label="Not sure"
            onPress={() => pickTyped(naming)}
            style={{ flex: 1 }}
          />
        </Row>
      </Card>
    );
  }

  return (
    <>
      <Row>
        <Field
          label="Search by name or muscle"
          value={search}
          onChangeText={setSearch}
          placeholder={allowNew ? 'Search or type your own' : 'Bench press, back, biceps'}
          autoCorrect={false}
          returnKeyType="search"
        />
      </Row>
      {canAdd && (
        <Button secondary label={`Use “${search.trim()}”`} icon="add"
          onPress={() => {
            Keyboard.dismiss();
            setNaming(search.trim());
          }}
        />
      )}
      {matches.length === 0 && !canAdd && <Empty>No exercise matches “{search.trim()}”.</Empty>}
      {matches.length > 0 && (
        <List>
          {matches.map(({ name, detail }) => (
            <LinkRow
              key={name}
              left={<ExerciseThumb name={name} />}
              title={name}
              detail={detail}
              checked={selected && selected.includes(name)}
              onPress={() => onPick(name)}
            />
          ))}
        </List>
      )}
    </>
  );
}
