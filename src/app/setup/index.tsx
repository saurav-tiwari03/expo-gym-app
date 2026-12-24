import { router } from "expo-router";
import { Keyboard } from "react-native";

import { SetupPage } from "@/components/setup-page";
import { Button, Field, Row } from "@/components/ui";
import { cloud } from "@/lib/cloud-backup";
import { settings } from "@/lib/settings";
import { leaveSetup } from "@/lib/setup-navigation";

export default function WelcomeScreen() {
  const { name, onboarded } = settings.useValue();
  const { email } = cloud.useValue();

  function start() {
    Keyboard.dismiss();
    router.push({ pathname: "/setup/[step]", params: { step: "gender" } });
  }

  function skip() {
    settings.update({ onboarded: true });
    leaveSetup();
  }

  return (
    <SetupPage
      title={onboarded ? "Update your plan" : "Welcome to Gym Tracker"}
      subtitle="A few questions to work out your calories, macros and water. It takes about a minute."
      note={
        email === null
          ? "Your answers stay on this phone."
          : "Saved on this phone and in your account."
      }
      button="Start"
      disabled={name.trim() === ""}
      onContinue={start}
      footer={
        onboarded ? null : (
          <Button secondary label="Skip for now" onPress={skip} />
        )
      }
    >
      <Row>
        <Field
          label="What should we call you?"
          value={name}
          onChangeText={(value) => settings.update({ name: value })}
          autoCapitalize="words"
          returnKeyType="done"
        />
      </Row>
    </SetupPage>
  );
}
