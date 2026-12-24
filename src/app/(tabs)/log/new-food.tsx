import { router } from 'expo-router';

import { CustomFoodForm } from '@/components/custom-food-form';
import { ThemedText } from '@/components/themed-text';
import { Screen } from '@/components/ui';
import { useFoodBase, useMealParams } from '@/lib/food-flow';

export default function NewFoodScreen() {
  const base = useFoodBase();
  const params = useMealParams();
  return (
    <Screen>
      <CustomFoodForm
        onSaved={(food) =>
          router.replace({ pathname: `${base}/quantity`, params: { ...params, food } })
        }
      />
      <ThemedText type="small" themeColor="muted">
        Enter the numbers for one serving, such as 100 g, 1 piece or 1 bowl.
      </ThemedText>
    </Screen>
  );
}
