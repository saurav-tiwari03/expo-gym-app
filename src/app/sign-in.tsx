import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Keyboard } from "react-native";

import { SetupPage } from "@/components/setup-page";
import { ThemedText } from "@/components/themed-text";
import { Button, Field, Row } from "@/components/ui";
import {
  cloud,
  describeProblem,
  listCloudCopies,
  restoreFromCloud,
  sendCode,
  signIn,
  startBackingUp,
  type CloudCopy,
} from "@/lib/cloud-backup";
import { confirm } from "@/lib/confirm";
import { formatRecentDay, formatTime, useNow } from "@/lib/dates";
import { restart } from "@/lib/restart";
import { settings } from "@/lib/settings";
import { leaveSetup } from "@/lib/setup-navigation";

const CODE_LENGTH = 6;

export default function SignInScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { onboarded } = settings.useValue();
  const now = useNow();
  const [step, setStep] = useState<"email" | "code" | "copy">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [copy, setCopy] = useState<CloudCopy>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  function leave() {
    cloud.update({ asked: true });
    if (from === "settings") router.back();
    else leaveSetup();
  }

  async function run(task: () => Promise<void>) {
    if (busy) return;
    setMessage("");
    setBusy(true);
    try {
      await task();
    } catch (error) {
      setMessage(describeProblem(error));
    }
    setBusy(false);
  }

  const send = () =>
    run(async () => {
      await sendCode(email);
      setCode("");
      setStep("code");
    });

  const verify = (typed: string) =>
    run(async () => {
      Keyboard.dismiss();
      await signIn(email, typed);
      const [latest] = await listCloudCopies();
      if (latest) {
        setCopy(latest);
        setStep("copy");
      } else {
        startBackingUp();
        leave();
      }
    });

  function changeCode(text: string) {
    const digits = text.replace(/\D/g, "").slice(0, CODE_LENGTH);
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
      title: onboarded ? "Keep this phone’s data?" : "Start fresh?",
      message:
        "This phone is backed up from now on. That replaces today’s copy, if there is one. Copies from earlier days stay.",
      action: onboarded ? "Keep it" : "Start fresh",
      onConfirm: () => {
        startBackingUp();
        leave();
      },
    });
  }

  const problem = message !== "" && (
    <ThemedText accessibilityLiveRegion="polite">{message}</ThemedText>
  );

  if (step === "copy" && copy) {
    const savedAt = new Date(copy.savedAt);
    return (
      <SetupPage
        title="Welcome back"
        subtitle={`Your last backup is from ${formatRecentDay(savedAt, now)}, ${formatTime(savedAt)}. Restoring it replaces everything on this phone.`}
        button={busy ? "Restoring…" : "Restore my data"}
        disabled={busy}
        onContinue={() => restore(copy.day)}
        footer={
          <Button
            secondary
            label={onboarded ? "Keep this phone’s data" : "Start fresh"}
            disabled={busy}
            onPress={keepPhone}
          />
        }
      >
        {problem}
      </SetupPage>
    );
  }

  if (step === "code") {
    return (
      <SetupPage
        title="Check your email"
        subtitle={`We sent a ${CODE_LENGTH}-digit code to ${email.trim()}. It works for 10 minutes.`}
        button={busy ? "Checking…" : "Continue"}
        disabled={busy || code.length !== CODE_LENGTH}
        onContinue={() => verify(code)}
        footer={
          <Button
            secondary
            label="Send a new code"
            disabled={busy}
            onPress={send}
          />
        }
      >
        <Row>
          <Field
            key="code"
            label="Code"
            value={code}
            onChangeText={changeCode}
            placeholder="123456"
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            autoFocus
          />
        </Row>
        {problem}
        <Button
          secondary
          label="Use a different email"
          disabled={busy}
          onPress={() => {
            setMessage("");
            setStep("email");
          }}
        />
      </SetupPage>
    );
  }

  return (
    <SetupPage
      title="Sign up with your email"
      subtitle="Your workouts, food and weight are backed up to your account, so you can get them back on a new phone."
      note="No password needed. Already have an account? Use the same email."
      button={busy ? "Sending…" : "Continue"}
      disabled={busy || email.trim() === ""}
      onContinue={send}
      footer={
        <Button secondary label="Not now" disabled={busy} onPress={leave} />
      }
    >
      <Row>
        <Field
          key="email"
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => {
            if (email.trim() !== "") void send();
          }}
        />
      </Row>
      {problem}
    </SetupPage>
  );
}
