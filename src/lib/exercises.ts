import { createObject } from '@/lib/storage';

export const MUSCLES = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Abs',
  'Forearms',
] as const;
export type Muscle = (typeof MUSCLES)[number];

export type Exercise = { name: string; muscle: Muscle; kind: 'Compound' | 'Isolation' };

function list(muscle: Muscle, kind: Exercise['kind'], names: string[]): Exercise[] {
  return names.map((name) => ({ name, muscle, kind }));
}

/** The exercises you do, in the order the lists show them. */
export const EXERCISES: Exercise[] = [
  ...list('Chest', 'Compound', [
    'Barbell Bench Press',
    'Dumbbell Bench Press',
    'Incline Barbell Bench Press',
    'Incline Dumbbell Bench Press',
    'Smith Machine Press',
    'Incline Smith Machine Press',
  ]),
  ...list('Chest', 'Isolation', ['Pec Dec Flies', 'Cable Flies']),
  ...list('Chest', 'Compound', ['Push Ups']),
  ...list('Back', 'Compound', [
    'Pull Ups',
    'Lat Pulldown',
    'Single Arm Seated Row',
    'Mid Back Seated Row',
    'Bent-Over Barbell Row',
  ]),
  ...list('Triceps', 'Isolation', [
    'Cable Triceps Pushdown',
    'Overhead Cable Extension (Rope)',
    'Overhead Dumbbell Extension',
  ]),
  ...list('Triceps', 'Compound', ['Triceps Dips']),
  ...list('Biceps', 'Isolation', [
    'Preacher Curls',
    'Hammer Curls',
    'Incline Dumbbell Curl',
    'Standing Barbell Curl',
  ]),
  ...list('Shoulders', 'Compound', ['Dumbbell Shoulder Press']),
  ...list('Shoulders', 'Isolation', [
    'Machine Lateral Raises',
    'Dumbbell Lateral Raises',
    'Rear Delt Flies',
    'Face Pulls',
    'Shrugs',
  ]),
  ...list('Quads', 'Compound', ['Sumo Squat', 'Barbell Squat', 'Leg Press']),
  ...list('Quads', 'Isolation', ['Leg Extension']),
  ...list('Hamstrings', 'Isolation', ['Hamstring Curls']),
  ...list('Hamstrings', 'Compound', ['Romanian Deadlifts']),
  ...list('Quads', 'Compound', ['Bulgarian Dumbbell Split Squats', 'Lunges']),
  ...list('Abs', 'Isolation', ['Cable Crunches', 'Captain’s Chair Straight-Leg Raises']),
  ...list('Forearms', 'Isolation', [
    'Barbell Wrist Curls',
    'Reverse Wrist Curl',
    'Behind-the-Back Barbell Wrist Curl',
  ]),
];

/** Not in your routine, so lists only show them when you search. */
export const OTHER_EXERCISES: Exercise[] = [
  ...list('Chest', 'Compound', ['Machine Chest Press']),
  ...list('Back', 'Compound', ['Deadlift']),
  ...list('Back', 'Isolation', ['Straight Arm Pulldown']),
  ...list('Biceps', 'Isolation', ['Dumbbell Curl']),
  ...list('Shoulders', 'Compound', ['Arnold Press']),
  ...list('Glutes', 'Compound', ['Hip Thrust']),
  ...list('Glutes', 'Isolation', ['Cable Kickback']),
  ...list('Calves', 'Isolation', ['Calf Raise']),
  ...list('Abs', 'Isolation', ['Plank', 'Crunch', 'Hanging Leg Raise']),
];

const LEGS: Muscle[] = ['Quads', 'Hamstrings', 'Glutes', 'Calves'];

/** The body part you'd search for, where it isn't the muscle's own name. */
export const getBodyPart = (muscle: Muscle) => (LEGS.includes(muscle) ? 'Legs' : muscle);

/** The muscle you chose for each exercise you typed in yourself. */
const ownMuscles = createObject('own-muscles.v1', {} as Record<string, Muscle>);

export const setOwnMuscle = (name: string, muscle: Muscle) => ownMuscles.update({ [name]: muscle });

/** One of the app's exercises, not one you typed in. */
export function findBuiltIn(name: string) {
  const isMatch = (exercise: Exercise) => exercise.name === name;
  return EXERCISES.find(isMatch) ?? OTHER_EXERCISES.find(isMatch);
}

type Found = { name: string; muscle: Muscle; kind?: Exercise['kind'] };

function find(name: string, own: Record<string, Muscle>): Found | undefined {
  const muscle = Object.hasOwn(own, name) ? own[name] : undefined;
  return findBuiltIn(name) ?? (muscle && { name, muscle });
}

export const findExercise = (name: string) => find(name, ownMuscles.get());

/** `findExercise` for components, which then update when you choose a muscle. */
export function useFindExercise() {
  const own = ownMuscles.useValue();
  return (name: string) => find(name, own);
}

/** What to aim for: the first exercise of a workout gets an extra set. */
export function getTarget(name: string, position: number) {
  const sets = position === 0 ? 4 : 3;
  const kind = findExercise(name)?.kind;
  if (kind === 'Compound') return { sets, reps: '8–10', startReps: 8 };
  if (kind === 'Isolation') return { sets, reps: '12–15', startReps: 12 };
  return { sets, reps: '8–12', startReps: 10 };
}

/** "Chest · Shoulders · Triceps" for a day's exercises. */
export function describeMuscles(names: string[], findBy = findExercise) {
  const muscles = names.flatMap((name) => findBy(name)?.muscle ?? []);
  return [...new Set(muscles)].join(' · ');
}
