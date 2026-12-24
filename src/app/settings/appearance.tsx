import { reloadAppAsync } from 'expo';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card, Heading, Icon, Row, Screen } from '@/components/ui';
import { ACCENTS, Colors } from '@/constants/theme';
import { settings, type AccentName } from '@/lib/settings';

export default function AppearanceScreen() {
  const { darkMode, accent } = settings.useValue();

  // Colors are read once at startup.
  function apply(changes: { darkMode?: boolean; accent?: AccentName }) {
    settings.update(changes);
    void reloadAppAsync('Appearance changed');
  }

  return (
    <Screen>
      <Card>
        <Row style={styles.between}>
          <Heading>Dark mode</Heading>
          <Switch
            accessibilityLabel="Dark mode"
            value={darkMode}
            onValueChange={(on) => apply({ darkMode: on })}
            trackColor={{ true: Colors.accent, false: Colors.raised }}
          />
        </Row>
      </Card>
      <Card>
        <Heading>Accent color</Heading>
        <View style={styles.accents}>
          {(Object.keys(ACCENTS) as AccentName[]).map((name) => (
            <Pressable
              key={name}
              accessibilityRole="radio"
              accessibilityLabel={ACCENTS[name].label}
              accessibilityState={{ checked: name === accent }}
              onPress={() => name !== accent && apply({ accent: name })}
              style={styles.accent}>
              <View
                style={[
                  styles.swatch,
                  { backgroundColor: ACCENTS[name][darkMode ? 'dark' : 'light'] },
                ]}>
                {name === accent && <Icon name="check" color="onAccent" />}
              </View>
              <ThemedText themeColor="muted" style={styles.label}>
                {ACCENTS[name].label}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </Card>
      <ThemedText type="small" themeColor="muted">
        The app restarts to change its colors. Nothing you logged is lost.
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  between: {
    justifyContent: 'space-between',
  },
  accents: {
    flexDirection: 'row',
  },
  accent: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  swatch: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  label: {
    fontSize: 11,
    lineHeight: 15,
    textAlign: 'center',
  },
});
