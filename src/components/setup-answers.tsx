import { Picker } from '@react-native-picker/picker';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { BirthdayPicker } from '@/components/birthday-picker';
import { OptionCard } from '@/components/option-card';
import { Ruler } from '@/components/ruler';
import { ThemedText } from '@/components/themed-text';
import { Segments, type IconName } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { round } from '@/lib/numbers';
import { getTargetRange, toDateParts, toDateString, type Profile } from '@/lib/plan';
import type { Activity, Aim, Gender } from '@/lib/settings';

type AnswerProps = { profile: Profile; onChange: (changes: Partial<Profile>) => void };

// U+FE0E keeps iOS from drawing these as emoji.
const GENDERS: { value: Gender; symbol: string }[] = [
  { value: 'Male', symbol: '♂\uFE0E' },
  { value: 'Female', symbol: '♀\uFE0E' },
  { value: 'Other', symbol: '⚥\uFE0E' },
];

export function GenderAnswer({ profile, onChange }: AnswerProps) {
  return GENDERS.map(({ value, symbol }) => (
    <OptionCard
      key={value}
      title={value}
      symbol={symbol}
      selected={profile.gender === value}
      onPress={() => onChange({ gender: value })}
    />
  ));
}

const YOUNGEST = 13;
const OLDEST = 100;

/** Noon, so a clock change can't move it to another day. */
function yearsAgo(years: number) {
  const now = new Date();
  return new Date(now.getFullYear() - years, now.getMonth(), now.getDate(), 12);
}

export function BirthdayAnswer({ profile, onChange }: AnswerProps) {
  const [range] = useState(() => ({ min: yearsAgo(OLDEST), max: yearsAgo(YOUNGEST) }));
  const { year, month, day } = toDateParts(profile.birthday);
  return (
    <BirthdayPicker
      {...range}
      value={new Date(year, month - 1, day, 12)}
      onChange={(date) => onChange({ birthday: toDateString(date) })}
    />
  );
}

const WEIGHT_UNITS = ['Kilograms', 'Pounds'] as const;
const LB_PER_KG = 2.20462;

export function WeightAnswer({ profile, onChange }: AnswerProps) {
  const [unit, setUnit] = useState<(typeof WEIGHT_UNITS)[number]>('Kilograms');
  const [lb, setLb] = useState(0);

  return (
    <>
      <Segments
        options={WEIGHT_UNITS}
        value={unit}
        onChange={(next) => {
          setLb(round(profile.kg * LB_PER_KG, 1));
          setUnit(next);
        }}
      />
      <View style={styles.middle}>
        {unit === 'Kilograms' ? (
          <Ruler
            key="kg"
            label="Weight"
            unit="kg"
            value={profile.kg}
            min={30}
            max={250}
            onChange={(kg) => onChange({ kg })}
          />
        ) : (
          <Ruler
            key="lb"
            label="Weight"
            unit="lb"
            value={lb}
            min={67}
            max={551}
            onChange={(next) => {
              setLb(next);
              onChange({ kg: round(next / LB_PER_KG, 1) });
            }}
          />
        )}
      </View>
    </>
  );
}

const HEIGHT_UNITS = ['Centimeters', 'Feet and inches'] as const;
const CM_PER_INCH = 2.54;
const MIN_CM = 120;
const MAX_CM = 230;
const MIN_INCHES = Math.ceil(MIN_CM / CM_PER_INCH);
const MAX_INCHES = Math.floor(MAX_CM / CM_PER_INCH);

type HeightOption = { label: string; value: number };
const CENTIMETERS: HeightOption[] = Array.from({ length: MAX_CM - MIN_CM + 1 }, (_, i) => ({
  label: `${MIN_CM + i} cm`,
  value: MIN_CM + i,
}));
const FEET: HeightOption[] = Array.from({ length: MAX_INCHES - MIN_INCHES + 1 }, (_, i) => {
  const inches = MIN_INCHES + i;
  return { label: `${Math.floor(inches / 12)}′ ${inches % 12}″`, value: inches };
});

export function HeightAnswer({ profile, onChange }: AnswerProps) {
  const [unit, setUnit] = useState<(typeof HEIGHT_UNITS)[number]>('Centimeters');
  const inches = Math.min(
    MAX_INCHES,
    Math.max(MIN_INCHES, Math.round(profile.height / CM_PER_INCH))
  );

  const isMetric = unit === 'Centimeters';

  return (
    <>
      <Segments options={HEIGHT_UNITS} value={unit} onChange={setUnit} />
      <View style={styles.middle}>
        <Picker
          key={unit}
          accessibilityLabel="Height"
          selectedValue={isMetric ? profile.height : inches}
          onValueChange={(value) =>
            onChange({ height: isMetric ? Number(value) : Math.round(Number(value) * CM_PER_INCH) })
          }
          itemStyle={styles.pickerItem}
          style={Platform.OS === 'web' && styles.webPicker}>
          {(isMetric ? CENTIMETERS : FEET).map(({ label, value }) => (
            <Picker.Item key={value} label={label} value={value} />
          ))}
        </Picker>
      </View>
    </>
  );
}

const AIMS: { value: Aim; detail: string; icon: IconName }[] = [
  { value: 'Build muscle', detail: 'Eat a little more and train for size', icon: 'dumbbell' },
  { value: 'Gain strength', detail: 'Lift heavier over time', icon: 'trend' },
  { value: 'Lose fat', detail: 'Eat less and keep your muscle', icon: 'weight' },
  { value: 'Maintain', detail: 'Stay fit at your current weight', icon: 'heart' },
];

export function GoalAnswer({ profile, onChange }: AnswerProps) {
  return AIMS.map(({ value, detail, icon }) => (
    <OptionCard
      key={value}
      title={value}
      detail={detail}
      icon={icon}
      selected={profile.aim === value}
      onPress={() => onChange({ aim: value })}
    />
  ));
}

export function TargetAnswer({ profile, onChange }: AnswerProps) {
  const { min, max } = getTargetRange(profile);
  const target = profile.targetKg ?? profile.kg;
  const change = round(target - profile.kg, 1);

  return (
    <View style={styles.middle}>
      <Ruler
        label="Target weight"
        unit="kg"
        value={target}
        min={min}
        max={max}
        onChange={(targetKg) => onChange({ targetKg })}
      />
      <ThemedText themeColor="muted" style={styles.caption}>
        {change === 0
          ? 'Same as now'
          : `${Math.abs(change)} kg ${change < 0 ? 'less' : 'more'} than now`}
      </ThemedText>
    </View>
  );
}

const ACTIVITIES: { value: Activity; detail: string }[] = [
  { value: 'Mostly sitting', detail: 'Desk job or studying' },
  { value: 'Lightly active', detail: 'Some walking most days' },
  { value: 'On my feet', detail: 'Standing or walking for most of the day' },
  { value: 'Very active', detail: 'Physical work' },
];

export function ActivityAnswer({ profile, onChange }: AnswerProps) {
  return ACTIVITIES.map(({ value, detail }) => (
    <OptionCard
      key={value}
      title={value}
      detail={detail}
      selected={profile.activity === value}
      onPress={() => onChange({ activity: value })}
    />
  ));
}

export function DaysAnswer({ profile, onChange }: AnswerProps) {
  return [2, 3, 4, 5, 6].map((days) => (
    <OptionCard
      key={days}
      title={`${days} days`}
      selected={profile.trainingDays === days}
      onPress={() => onChange({ trainingDays: days })}
    />
  ));
}

const styles = StyleSheet.create({
  middle: {
    flex: 1,
    justifyContent: 'center',
  },
  pickerItem: {
    color: Colors.text,
  },
  webPicker: {
    alignSelf: 'center',
    padding: 12,
    borderWidth: 0,
    borderRadius: 12,
    fontSize: 20,
    color: Colors.text,
    backgroundColor: Colors.raised,
  },
  caption: {
    marginTop: 20,
    textAlign: 'center',
  },
});
