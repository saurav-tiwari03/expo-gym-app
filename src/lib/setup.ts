import { getPlan, withTarget, type CompleteProfile, type Profile } from '@/lib/plan';
import { round } from '@/lib/numbers';
import { settings } from '@/lib/settings';
import { createOptional } from '@/lib/storage';
import { weights } from '@/lib/weight';

export const STEPS = [
  'gender',
  'birthday',
  'weight',
  'height',
  'goal',
  'target',
  'activity',
  'days',
  'plan',
] as const;
export type Step = (typeof STEPS)[number];

/** Answers so far. Saved, so closing the app halfway doesn't lose them. */
export const draft = createOptional<Profile>('setup.v1');

function getSavedProfile(): Profile {
  const { gender, birthday, height, aim, targetKg, activity, trainingDays } = settings.get();
  return {
    gender,
    birthday: birthday ?? '2000-01-01',
    height: height ?? 170,
    kg: round(weights.get().at(-1)?.kg ?? 70, 1),
    aim,
    targetKg,
    activity,
    trainingDays,
  };
}

export function getProfile(editing: boolean) {
  return (editing ? null : draft.get()) ?? getSavedProfile();
}

function saveProfile({ kg, ...answers }: Profile) {
  settings.update(answers);
  if (kg !== weights.get().at(-1)?.kg) weights.add({ kg });
}

/** Saves one answer changed from the profile page, leaving the calorie goals alone. */
export function saveAnswer(step: Step, profile: Profile) {
  if (step === 'gender') settings.update({ gender: profile.gender });
  if (step === 'birthday') settings.update({ birthday: profile.birthday });
  if (step === 'height') settings.update({ height: profile.height });
  if (step === 'activity') settings.update({ activity: profile.activity });
  if (step === 'goal') {
    settings.update({ aim: profile.aim, targetKg: withTarget(profile).targetKg });
  }
}

export function finishSetup(profile: CompleteProfile) {
  saveProfile(profile);
  const { kcal, protein, carbs, fat, fibre, waterMl } = getPlan(profile, new Date());
  settings.update({ kcal, protein, carbs, fat, fibre, waterMl, onboarded: true });
  draft.set(null);
}
