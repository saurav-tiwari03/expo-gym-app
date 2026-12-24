import type { Activity, Aim, Gender } from '@/lib/settings';

export type Profile = {
  gender: Gender | null;
  birthday: string;
  height: number;
  kg: number;
  aim: Aim | null;
  /** Null when the goal isn't about body weight. */
  targetKg: number | null;
  activity: Activity | null;
  trainingDays: number;
};

export type CompleteProfile = Profile & { gender: Gender; aim: Aim; activity: Activity };

export function isComplete(profile: Profile): profile is CompleteProfile {
  return profile.gender !== null && profile.aim !== null && profile.activity !== null;
}

export function toDateParts(birthday: string) {
  const [year, month, day] = birthday.split('-').map(Number);
  return { year, month, day };
}

/** "YYYY-MM-DD" in local time. */
export function toDateString(date: Date) {
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function getAge(birthday: string, now: Date) {
  const { year, month, day } = toDateParts(birthday);
  const hadBirthday =
    now.getMonth() + 1 > month || (now.getMonth() + 1 === month && now.getDate() >= day);
  return now.getFullYear() - year - (hadBirthday ? 0 : 1);
}

/** Body weight at the given BMI. */
function kgAtBmi(bmi: number, height: number) {
  return bmi * (height / 100) ** 2;
}

/** The lowest body weight in the healthy range. */
export function getMinHealthyKg(height: number) {
  return Math.ceil(kgAtBmi(18.5, height));
}

export function hasWeightTarget(aim: Aim | null) {
  return aim === 'Lose fat' || aim === 'Build muscle';
}

export function getTargetRange({ aim, kg, height }: Pick<Profile, 'aim' | 'kg' | 'height'>) {
  return aim === 'Lose fat'
    ? { min: Math.min(getMinHealthyKg(height), Math.floor(kg)), max: Math.floor(kg) }
    : { min: Math.ceil(kg), max: Math.ceil(kg) + 40 };
}

/** Keeps the target in line with the goal after either one changes. */
export function withTarget(profile: Profile): Profile {
  if (!hasWeightTarget(profile.aim)) return { ...profile, targetKg: null };
  const { min, max } = getTargetRange(profile);
  const { targetKg, aim, kg } = profile;
  if (targetKg !== null && targetKg >= min && targetKg <= max) return profile;
  const suggested = Math.round(kg * (aim === 'Lose fat' ? 0.92 : 1.05));
  return { ...profile, targetKg: Math.min(max, Math.max(min, suggested)) };
}

/** Energy use as a multiple of resting energy, before workouts. */
const ACTIVITY_FACTOR: Record<Activity, number> = {
  'Mostly sitting': 1.2,
  'Lightly active': 1.35,
  'On my feet': 1.5,
  'Very active': 1.7,
};
const FACTOR_PER_TRAINING_DAY = 0.03;

const AIM_FACTOR: Record<Aim, number> = {
  'Build muscle': 1.1,
  'Gain strength': 1.05,
  'Lose fat': 0.8,
  Maintain: 1,
};

/** Mifflin-St Jeor constants. "Other" uses the midpoint. */
const GENDER_OFFSET: Record<Gender, number> = { Male: 5, Female: -161, Other: -78 };

export type Plan = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fibre: number;
  waterMl: number;
  /** Set when fat loss was asked for but the plan holds weight steady instead. */
  noDeficit: 'under 18' | 'low weight' | null;
};

export function getPlan(profile: CompleteProfile, now: Date): Plan {
  const { kg, height, gender, aim, activity, trainingDays } = profile;
  const age = getAge(profile.birthday, now);
  const resting = 10 * kg + 6.25 * height - 5 * age + GENDER_OFFSET[gender];
  const maintenance =
    resting * (ACTIVITY_FACTOR[activity] + trainingDays * FACTOR_PER_TRAINING_DAY);

  let noDeficit: Plan['noDeficit'] = null;
  if (aim === 'Lose fat') {
    if (age < 18) noDeficit = 'under 18';
    else if (kg <= getMinHealthyKg(height)) noDeficit = 'low weight';
  }
  // Never plan below resting needs.
  const wanted = Math.max(resting, maintenance * (noDeficit ? 1 : AIM_FACTOR[aim]));
  const kcal = Math.round(wanted / 50) * 50;

  // At a high body weight, protein by total weight comes out far too high.
  const proteinKg = Math.min(kg, kgAtBmi(27, height));
  const protein = Math.round((proteinKg * (aim === 'Lose fat' ? 2 : 1.8)) / 5) * 5;
  const fat = Math.round((kcal * 0.25) / 9 / 5) * 5;
  const carbs = Math.round((kcal - protein * 4 - fat * 9) / 4 / 5) * 5;
  // The usual guideline is 14 g for every 1,000 kcal.
  const fibre = Math.round((kcal * 0.014) / 5) * 5;
  const waterMl = Math.min(4000, Math.round((kg * 35) / 250) * 250);
  return { kcal, protein, carbs, fat, fibre, waterMl, noDeficit };
}
