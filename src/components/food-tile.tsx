import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

export function FoodTile({ emoji = '🍽️', size = 42 }: { emoji?: string; size?: number }) {
  return (
    <View style={[styles.tile, { width: size, height: size }]}>
      <Text style={{ fontSize: size * 0.52, lineHeight: size * 0.68 }}>{emoji}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: Colors.raised,
  },
});
