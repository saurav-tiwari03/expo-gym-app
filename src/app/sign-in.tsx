import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';

import { SetupPage } from '@/components/setup-page';
import { CodeField, EmailField } from '@/components/sign-in-fields';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import {
  cloud,
  describeProblem,
  isWrongCode,
  listCloudCopies,
  restoreFromCloud,
  sendCode,
  signIn,
  startBackingUp,
  type CloudCopy,
} from '@/lib/cloud-backup';
import { confirm } from '@/lib/confirm';
import { formatRecentDay, formatTime, useNow } from '@/lib/dates';
import { restart } from '@/lib/restart';
import { settings } from '@/lib/settings';
import { leaveSetup } from '@/lib/setup-navigation';

const CODE_LENGTH = 6;
/** The server doesn't send another one sooner. */
const SECONDS_BETWEEN_CODES = 30;

export default function SignInScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { onboarded } = settings.useValue();
  const now = useNow();
  const [step, setStep] = useState<'email' | 'code' | 'copy'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [copy, setCopy] = useState<CloudCopy>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  /** Seconds until another code can be sent. */
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  function leave() {
    cloud.update({ asked: true });
    if (from === 'settings') router.back();
    else leaveSetup();
  }

  async function run(task: () => Promise<void>) {
    if (busy) return;
    setMessage('');
    setBusy(true);
    try {
      await task();
    } catch (error) {
      setMessage(describeProblem(error));
      if (isWrongCode(error)) setCode('');
    }
    setBusy(false);
  }

  const send = () =>
    run(async () => {
      await sendCode(email);
      setCode('');
      setWait(SECONDS_BETWEEN_CODES);
      setStep('code');
    });

  const verify = (typed: string) =>
    run(async () => {
      await signIn(email, typed);
      Keyboard.dismiss();
      const [latest] = await listCloudCopies();
      if (latest) {
        setCopy(latest);
        setStep('copy');
      } else {
        startBackingUp();
        leave();
      }
    });

  function changeCode(digits: string) {
    setMessage('');
    setCode(digits);
    if (digits.length === CODE_LENGTH && digits !== code) void verify(digits);
  }

  const restore = (day: string) =>
    run(async () => {
      await restoreFromCloud(day);
      leave();
      await restart();
    });

  function keepPhone() {
    confirm({
      title: onboarded ? 'Keep this phone’s data?' : 'Start fresh?',
      message:
        'This phone is backed up from now on. That replaces today’s copy, if there is one. Copies from earlier days stay.',
      action: onboarded ? 'Keep it' : 'Start fresh',
      onConfirm: () => {
        startBackingUp();
        leave();
      },
    });
  }

  const problem = message !== '' && (
    <ThemedText accessibilityLiveRegion="polite" themeColor="danger">
      {message}
    </ThemedText>
  );

  if (step === 'copy' && copy) {
    const savedAt = new Date(copy.savedAt);
    return (
      <SetupPage
        title="Welcome back"
        subtitle={`Your last backup is from ${formatRecentDay(savedAt, now)}, ${formatTime(savedAt)}. Restoring it replaces everything on this phone.`}
        button={busy ? 'Restoring…' : 'Restore my data'}
        disabled={busy}
        onContinue={() => restore(copy.day)}
        footer={
          <Button
            secondary
            label={onboarded ? 'Keep this phone’s data' : 'Start fresh'}
            disabled={busy}
            onPress={keepPhone}
          />
        }>
        {problem}
      </SetupPage>
    );
  }

  if (step === 'code') {
    return (
      <SetupPage
        title="Check your email"
        subtitle={`Enter the ${CODE_LENGTH}-digit code we sent to ${email.trim()}. It works for 10 minutes.`}
        button={busy ? 'Checking…' : 'Continue'}
        disabled={busy || code.length !== CODE_LENGTH}
        onContinue={() => verify(code)}>
        <CodeField
          length={CODE_LENGTH}
          value={code}
          onChange={changeCode}
          invalid={message !== ''}
          busy={busy}
        />
        {problem}
        <View style={styles.links}>
          <TextLink
            label="Change email"
            disabled={busy}
            onPress={() => {
              setMessage('');
              setStep('email');
            }}
          />
          <TextLink
            label={wait > 0 ? `New code in ${wait}s` : 'Send a new code'}
            disabled={busy || wait > 0}
            onPress={send}
          />
        </View>
      </SetupPage>
    );
  }

  return (
    <SetupPage
      title="Sign up with your email"
      subtitle="Your workouts, food and weight are backed up to your account, so you can get them back on a new phone."
      note="No password needed. Already have an account? Use the same email."
      button={busy ? 'Sending…' : 'Continue'}
      disabled={busy || email.trim() === ''}
      onContinue={send}
      footer={<Button secondary label="Not now" disabled={busy} onPress={leave} />}>
      <EmailField
        value={email}
        onChangeText={(text) => {
          setMessage('');
          setEmail(text);
        }}
        invalid={message !== ''}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => {
          if (email.trim() !== '') void send();
        }}
      />
      {problem}
    </SetupPage>
  );
}

function TextLink({
  label,
  disabled,
  onPress,
}: {
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={12}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}>
      <ThemedText themeColor={disabled ? 'muted' : 'accent'} style={styles.link}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingTop: Spacing.two,
  },
  link: {
    fontSize: 15,
    fontWeight: 600,
    fontVariant: ['tabular-nums'],
  },
  pressed: {
    opacity: 0.6,
  },
});
