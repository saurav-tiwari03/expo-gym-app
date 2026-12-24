import DateTimePicker from '@react-native-community/datetimepicker';

import { Colors } from '@/constants/theme';
import { settings } from '@/lib/settings';

export type DateFieldProps = {
  label: string;
  value: Date;
  max: Date;
  onChange: (date: Date) => void;
};

/** The iPhone's own date button, which opens its calendar. */
export function DateField({ label, value, max, onChange }: DateFieldProps) {
  return (
    <DateTimePicker
      mode="date"
      display="compact"
      value={value}
      maximumDate={max}
      themeVariant={settings.get().darkMode ? 'dark' : 'light'}
      accentColor={Colors.accent}
      accessibilityLabel={label}
      onValueChange={(_, date) => onChange(date)}
    />
  );
}
