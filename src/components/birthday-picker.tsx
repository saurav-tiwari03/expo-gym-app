import DateTimePicker from '@react-native-community/datetimepicker';

import { Colors } from '@/constants/theme';
import { settings } from '@/lib/settings';

export type BirthdayPickerProps = {
  value: Date;
  min: Date;
  max: Date;
  onChange: (date: Date) => void;
};

/** The iPhone's own date wheel. */
export function BirthdayPicker({ value, min, max, onChange }: BirthdayPickerProps) {
  return (
    <DateTimePicker
      mode="date"
      display="spinner"
      value={value}
      minimumDate={min}
      maximumDate={max}
      themeVariant={settings.get().darkMode ? 'dark' : 'light'}
      textColor={Colors.text}
      accessibilityLabel="Birthday"
      onValueChange={(_, date) => onChange(date)}
    />
  );
}
