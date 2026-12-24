import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button, Card, Field, Heading, Row, Screen } from '@/components/ui';
import { confirm } from '@/lib/confirm';
import { getGeminiKey, removeGeminiKey, saveGeminiKey } from '@/lib/gemini-key';

export default function GeminiScreen() {
  /** Undefined until the keychain has been read. */
  const [hasKey, setHasKey] = useState<boolean>();
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    getGeminiKey().then(
      (key) => setHasKey(key !== null),
      () => setHasKey(false)
    );
  }, []);

  async function save() {
    Keyboard.dismiss();
    try {
      await saveGeminiKey(text.trim());
      setText('');
      setHasKey(true);
      setMessage('Key saved. You can add food with a photo now.');
    } catch {
      setMessage('The key couldn’t be saved. Try again.');
    }
  }

  function remove() {
    confirm({
      title: 'Remove the key?',
      message: 'Adding food with a photo stops working until you add another.',
      action: 'Remove',
      onConfirm: () => {
        removeGeminiKey().then(
          () => {
            setHasKey(false);
            setMessage('');
          },
          () => setMessage('The key couldn’t be removed. Try again.')
        );
      },
    });
  }

  return (
    <Screen>
      <Card>
        <Heading>{hasKey ? 'Your key is saved' : 'Gemini key'}</Heading>
        <ThemedText type="small" themeColor="muted">
          Google’s Gemini reads your food photos. The key is free from Google AI Studio and stays in
          this phone’s keychain.
        </ThemedText>
        <Row>
          <Field
            label={hasKey ? 'Replace it with a new key' : 'Paste your key'}
            value={text}
            onChangeText={setText}
            placeholder="Key from Google AI Studio"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
          />
        </Row>
        <Button label="Save key" disabled={text.trim() === ''} onPress={save} />
        <Button
          secondary
          label="Get a free key"
          onPress={() => WebBrowser.openBrowserAsync('https://aistudio.google.com/apikey')}
        />
        {hasKey && <Button secondary label="Remove key" onPress={remove} />}
      </Card>
      {message !== '' && <ThemedText accessibilityLiveRegion="polite">{message}</ThemedText>}
      <ThemedText type="small" themeColor="muted">
        On the free tier, Google may use the photos and text you send to improve its products. Keep
        people and personal things out of the picture.
      </ThemedText>
    </Screen>
  );
}
