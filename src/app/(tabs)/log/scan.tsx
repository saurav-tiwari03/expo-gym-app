import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { FoodTile } from '@/components/food-tile';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Field, Heading, Row, Screen } from '@/components/ui';
import { APP_NAME } from '@/lib/app-name';
import { lookUpBarcode, type BarcodeResult } from '@/lib/barcode';
import { customFoods, type LibraryFood } from '@/lib/food-library';
import { useFoodBase, useMealParams } from '@/lib/food-flow';
import { formatMacros } from '@/lib/nutrition';

export default function ScanScreen() {
  const base = useFoodBase();
  const params = useMealParams();
  const [state, setState] = useState<BarcodeResult | { status: 'scanning' | 'loading' }>({
    status: 'scanning',
  });
  const [code, setCode] = useState('');
  // The camera reports the same barcode many times a second.
  const busy = useRef(false);

  async function lookUp(barcode: string) {
    if (busy.current) return;
    busy.current = true;
    Keyboard.dismiss();
    setCode(barcode);
    setState({ status: 'loading' });
    setState(await lookUpBarcode(barcode));
  }

  function scanAgain() {
    busy.current = false;
    setCode('');
    setState({ status: 'scanning' });
  }

  function save(food: LibraryFood) {
    if (!customFoods.get().some((item) => item.name === food.name)) customFoods.add(food);
    router.replace({ pathname: `${base}/quantity`, params: { ...params, food: food.name } });
  }

  return (
    <Screen>
      {state.status === 'scanning' && (
        <>
          <Scanner onScan={lookUp} />
          <Card>
            <Row>
              <Field
                label="Or type the number under the barcode"
                value={code}
                onChangeText={setCode}
                placeholder="8901234567890"
                keyboardType="number-pad"
              />
            </Row>
            <Button
              secondary
              label="Look up"
              disabled={!/^\d{8,14}$/.test(code)}
              onPress={() => lookUp(code)}
            />
          </Card>
        </>
      )}
      {state.status === 'loading' && (
        <Card>
          <ThemedText themeColor="muted">Looking up {code}…</ThemedText>
        </Card>
      )}
      {state.status === 'found' && (
        <Card>
          <Row style={{ gap: 12 }}>
            <FoodTile />
            <View style={{ flex: 1 }}>
              <Heading>{state.food.name}</Heading>
              <ThemedText type="small" themeColor="muted">
                {state.food.serving} · {Math.round(state.food.kcal)} kcal
              </ThemedText>
              <ThemedText type="small" themeColor="muted">
                {formatMacros(state.food)}
              </ThemedText>
            </View>
          </Row>
          <Button label="Use this food" onPress={() => save(state.food)} />
        </Card>
      )}
      {(state.status === 'missing' || state.status === 'failed') && (
        <Card>
          <ThemedText themeColor="muted">
            {state.status === 'missing'
              ? 'There’s no nutrition info for this product. Go back and create your own food.'
              : 'Couldn’t reach the food database. Check your connection and try again.'}
          </ThemedText>
        </Card>
      )}
      {state.status !== 'scanning' && state.status !== 'loading' && (
        <Button secondary label="Scan again" onPress={scanAgain} />
      )}
      <ThemedText type="small" themeColor="muted">
        Product data comes from Open Food Facts. Only the barcode is sent.
      </ThemedText>
    </Screen>
  );
}

function Scanner({ onScan }: { onScan: (code: string) => void }) {
  const [permission, requestPermission] = useCameraPermissions();
  if (!permission) return null;
  if (!permission.granted) {
    return (
      <Card>
        <ThemedText themeColor="muted">
          {permission.canAskAgain
            ? 'The camera is only used to read barcodes.'
            : `Camera access is off. Turn it on for ${APP_NAME} in the iPhone Settings app.`}
        </ThemedText>
        {permission.canAskAgain && <Button label="Allow camera" onPress={requestPermission} />}
      </Card>
    );
  }
  return (
    <View style={styles.frame}>
      <CameraView
        style={styles.camera}
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={({ data }) => onScan(data)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    height: 300,
    borderRadius: 20,
    overflow: 'hidden',
  },
  camera: {
    flex: 1,
  },
});
