import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DateField } from '@/components/date-field';
import { ThemedText } from '@/components/themed-text';
import {
  Button,
  Card,
  EntryRow,
  Heading,
  Icon,
  IconButton,
  List,
  Row,
  Screen,
  Segments,
} from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { confirmDelete } from '@/lib/confirm';
import { CAMERA_DENIED, type PhotoSource } from '@/lib/get-photo';
import {
  addProgressPhoto,
  deleteProgressPhoto,
  POSES,
  useProgressPhotos,
  type Pose,
  type ProgressPhoto,
} from '@/lib/progress-photos';

const formatDate = (date: Date) =>
  date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function ProgressPhotosScreen() {
  const [pose, setPose] = useState<Pose>('Front');
  const photos = useProgressPhotos().filter((photo) => photo.pose === pose);

  return (
    <Screen>
      <Segments options={POSES} value={pose} onChange={setPose} />
      {photos.length > 0 && <Compare key={pose} photos={photos} />}
      <AddPhoto pose={pose} />
      {photos.length > 0 && (
        <>
          <Heading>All {pose.toLowerCase()} photos</Heading>
          <List>
            {[...photos].reverse().map((photo) => (
              <EntryRow
                key={photo.name}
                left={<Image source={photo.uri} style={styles.thumb} accessible={false} />}
                title={formatDate(photo.day)}
                onDelete={() =>
                  confirmDelete(`${pose} photo, ${formatDate(photo.day)}`, () =>
                    deleteProgressPhoto(photo)
                  )
                }
              />
            ))}
          </List>
        </>
      )}
      <ThemedText type="small" themeColor="muted">
        Photos stay in this app on your phone. They aren’t added to your Photos, and backups from
        Settings don’t include them.
      </ThemedText>
    </Screen>
  );
}

/** Two photos side by side, the oldest and the newest until you pick others. */
function Compare({ photos }: { photos: ProgressPhoto[] }) {
  const [names, setNames] = useState<{ before?: string; after?: string }>({});
  const find = (name: string | undefined, fallback: number) => {
    const index = photos.findIndex((photo) => photo.name === name);
    return index >= 0 ? index : fallback;
  };
  const sides = [
    { key: 'before', label: 'Before', index: find(names.before, 0) },
    { key: 'after', label: 'After', index: find(names.after, photos.length - 1) },
  ] as const;

  if (photos.length === 1) {
    return (
      <Card>
        <Image
          source={photos[0].uri}
          style={styles.single}
          accessibilityLabel={`Photo from ${formatDate(photos[0].day)}`}
        />
        <ThemedText type="small" themeColor="muted" style={styles.center}>
          {formatDate(photos[0].day)}. Add another on a later day to compare them.
        </ThemedText>
      </Card>
    );
  }

  return (
    <Card>
      <Row style={styles.sides}>
        {sides.map(({ key, label, index }) => (
          <View key={key} style={styles.side}>
            <ThemedText type="smallBold" style={styles.center}>
              {label}
            </ThemedText>
            <Image
              source={photos[index].uri}
              style={styles.photo}
              accessibilityLabel={`${label}, ${formatDate(photos[index].day)}`}
            />
            <ThemedText type="small" style={styles.center}>
              {formatDate(photos[index].day)}
            </ThemedText>
            <Row style={styles.steps}>
              <IconButton
                filled
                name="back"
                label={`${label}: earlier photo`}
                color={index === 0 ? 'muted' : 'text'}
                onPress={() => setNames({ ...names, [key]: photos[Math.max(index - 1, 0)].name })}
              />
              <IconButton
                filled
                name="chevron"
                label={`${label}: later photo`}
                color={index === photos.length - 1 ? 'muted' : 'text'}
                onPress={() =>
                  setNames({
                    ...names,
                    [key]: photos[Math.min(index + 1, photos.length - 1)].name,
                  })
                }
              />
            </Row>
          </View>
        ))}
      </Row>
    </Card>
  );
}

function AddPhoto({ pose }: { pose: Pose }) {
  const [today] = useState(() => new Date());
  const [day, setDay] = useState(today);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  async function add(from: PhotoSource) {
    setProblem('');
    setBusy(true);
    try {
      const result = await addProgressPhoto(from, pose, day);
      if (result === CAMERA_DENIED) {
        setProblem('Allow the camera in your iPhone’s Settings, or choose a photo instead.');
      }
    } catch {
      setProblem('The photo couldn’t be saved. Try again.');
    }
    setBusy(false);
  }

  return (
    <Card>
      <Row style={styles.head}>
        <Icon name="camera" size={20} color="accent" />
        <Heading>Add a {pose.toLowerCase()} photo</Heading>
      </Row>
      <Row style={styles.date}>
        <ThemedText>Date</ThemedText>
        <DateField label="Date" value={day} max={today} onChange={setDay} />
      </Row>
      <Button label="Take photo" disabled={busy} onPress={() => add('camera')} />
      <Button
        secondary
        label="Choose from Photos"
        disabled={busy}
        onPress={() => add('library')}
      />
      {problem !== '' && (
        <ThemedText type="small" accessibilityLiveRegion="polite">
          {problem}
        </ThemedText>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  center: {
    textAlign: 'center',
  },
  sides: {
    alignItems: 'flex-start',
    gap: 12,
  },
  side: {
    flex: 1,
    gap: Spacing.two,
  },
  photo: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: 14,
    backgroundColor: Colors.raised,
  },
  single: {
    width: '70%',
    alignSelf: 'center',
    aspectRatio: 3 / 4,
    borderRadius: 14,
    backgroundColor: Colors.raised,
  },
  steps: {
    justifyContent: 'center',
  },
  head: {
    gap: 10,
  },
  date: {
    minHeight: 44,
    justifyContent: 'space-between',
  },
  thumb: {
    width: 45,
    height: 60,
    borderRadius: 8,
    backgroundColor: Colors.raised,
  },
});
