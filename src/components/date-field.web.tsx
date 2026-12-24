import type { DateFieldProps } from '@/components/date-field';
import { Colors } from '@/constants/theme';
import { toDateString } from '@/lib/plan';
import { settings } from '@/lib/settings';

/** The browser's own date field. */
export function DateField({ label, value, max, onChange }: DateFieldProps) {
  return (
    <input
      type="date"
      aria-label={label}
      value={toDateString(value)}
      max={toDateString(max)}
      onChange={(event) => {
        const [year, month, day] = event.target.value.split('-').map(Number);
        const date = new Date(year, month - 1, day, 12);
        // Empty or half-typed dates come through here too.
        if (year > 1900 && toDateString(date) <= toDateString(max)) onChange(date);
      }}
      style={{
        padding: 10,
        fontSize: 16,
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
