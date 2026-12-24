import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState, type ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  ActivityAnswer,
  BirthdayAnswer,
  DaysAnswer,
  GenderAnswer,
  GoalAnswer,
  HeightAnswer,
  TargetAnswer,
  WeightAnswer,
} from '@/components/setup-answers';
import { SetupPage } from '@/components/setup-page';
import { SetupPlan } from '@/components/setup-plan';
import { ProgressBar } from '@/components/ui';
import { hasWeightTarget, isComplete, withTarget, type Profile } from '@/lib/plan';
import { draft, finishSetup, getProfile, saveAnswer, STEPS, type Step } from '@/lib/setup';
import { leaveSetup } from '@/lib/setup-navigation';

type Page = {
  title: string;
  subtitle?: string;
  note?: string;
  centered?: boolean;
  Answer: ComponentType<{ profile: Profile; onChange: (changes: Partial<Profile>) => void }>;
  isAnswered?: (profile: Profile) => boolean;
};

const PAGES: Record<Exclude<Step, 'plan'>, Page> = {
  gender: {
    title: 'What is your gender?',
    note: 'Used to estimate how much energy you burn.',
    Answer: GenderAnswer,
    isAnswered: ({ gender }) => gender !== null,
  },
  birthday: {
    title: 'When is your birthday?',
    note: 'Your age changes how much energy you burn.',
    centered: true,
    Answer: BirthdayAnswer,
  },
  weight: { title: 'What is your weight?', centered: true, Answer: WeightAnswer },
  height: { title: 'What is your height?', centered: true, Answer: HeightAnswer },
  goal: {
    title: 'What is your top goal?',
    Answer: GoalAnswer,
    isAnswered: ({ aim }) => aim !== null,
  },
  target: { title: 'What is your target weight?', centered: true, Answer: TargetAnswer },
  activity: {
    title: 'How active is your day?',
    subtitle: 'Don’t count your workouts.',
    Answer: ActivityAnswer,
    isAnswered: ({ activity }) => activity !== null,
  },
  days: {
    title: 'How many days a week will you train?',
    subtitle: 'Used to estimate how much energy you burn.',
    Answer: DaysAnswer,
  },
};

export default function SetupStepScreen() {
  const params = useLocalSearchParams<{ step: string; edit?: string }>();
  const step = STEPS.find((item) => item === params.step);
  if (!step) return <Redirect href="/setup" />;
  return <SetupStep step={step} editing={params.edit !== undefined} />;
}

function SetupStep({ step, editing }: { step: Step; editing: boolean }) {
  const [profile, setProfile] = useState(() => getProfile(editing));

  const header = (
    <Stack.Screen
      options={{
        title: '',
        headerTitle: editing
          ? ''
          : () => (
              <View style={styles.progress}>
                <ProgressBar value={(STEPS.indexOf(step) + 1) / STEPS.length} />
              </View>
            ),
      }}
    />
  );

  if (step === 'plan') {
    if (!isComplete(profile)) return <Redirect href="/setup" />;
    return (
      <SetupPage
        title="Your plan is ready"
        button="Use this plan"
        onContinue={() => {
          finishSetup(profile);
          leaveSetup();
        }}>
        {header}
        <SetupPlan profile={profile} />
      </SetupPage>
    );
  }

  const { title, subtitle, note, centered, Answer, isAnswered } = PAGES[step];

  function next() {
    if (editing) {
      saveAnswer(step, profile);
      router.back();
      return;
    }
    const answered = withTarget(profile);
    draft.set(answered);
    let index = STEPS.indexOf(step) + 1;
    if (STEPS[index] === 'target' && !hasWeightTarget(answered.aim)) index += 1;
    router.push({ pathname: '/setup/[step]', params: { step: STEPS[index] } });
  }

  return (
    <SetupPage
      title={title}
      subtitle={subtitle}
      note={note}
      centered={centered}
      button={editing ? 'Save' : 'Continue'}
      disabled={isAnswered && !isAnswered(profile)}
      onContinue={next}>
      {header}
      <Answer
        profile={profile}
        onChange={(changes) => setProfile((current) => ({ ...current, ...changes }))}
      />
    </SetupPage>
  );
}

const styles = StyleSheet.create({
  progress: {
    width: 180,
  },
});
