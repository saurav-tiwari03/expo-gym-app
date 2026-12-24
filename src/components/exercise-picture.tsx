import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

import { MuscleMap, MuscleThumb } from '@/components/muscle-map';
import { EXERCISE_IMAGES } from '@/constants/exercise-images';
import { useFindExercise } from '@/lib/exercises';

/** Small picture of an exercise, for lists. */
export function ExerciseThumb({ name }: { name: string }) {
  const find = useFindExercise();
  const image = EXERCISE_IMAGES[name];
  if (!image) return <MuscleThumb muscle={find(name)?.muscle} />;
  // The row already says the name, so VoiceOver skips the picture.
  return <Image source={image} style={styles.thumb} accessible={false} />;
}

/** Large picture of an exercise, for its own page. */
export function ExercisePicture({ name, size = 260 }: { name: string; size?: number }) {
  const find = useFindExercise();
  const image = EXERCISE_IMAGES[name];
  if (!image) {
    const muscle = find(name)?.muscle;
    return <MuscleMap muscles={muscle ? [muscle] : []} height={size * 0.73} />;
  }
  return (
    <Image
      source={image}
      style={[styles.picture, { width: size, height: size }]}
      accessibilityLabel={`${name} demonstration`}
    />
  );
}

const styles = StyleSheet.create({
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 10,
  },
  picture: {
    borderRadius: 20,
  },
});
