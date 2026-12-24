import type { BirthdayPickerProps } from '@/components/birthday-picker';
import { Colors } from '@/constants/theme';
import { settings } from '@/lib/settings';
import { toDateString } from '@/lib/plan';

/** Browsers have no date wheel, so this is their own date field. */
export function BirthdayPicker({ value, min, max, onChange }: BirthdayPickerProps) {
  return (
    <input
      type="date"
      aria-label="Birthday"
      value={toDateString(value)}
      min={toDateString(min)}
      max={toDateString(max)}
      onChange={(event) => {
        const [year, month, day] = event.target.value.split('-').map(Number);
        const date = new Date(year, month - 1, day, 12);
        // Empty or half-typed dates come through here too.
        if (date >= min && date <= max) onChange(date);
      }}
      style={{
        alignSelf: 'center',
        padding: 12,
        fontSize: 20,
        fontFamily: 'inherit',
        color: Colors.text,
        colorScheme: settings.get().darkMode ? 'dark' : 'light',
        backgroundColor: Colors.raised,
        border: 'none',
        borderRadius: 12,
      }}
    />
  );
}
