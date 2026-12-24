import { ThemedText } from '@/components/themed-text';
import { Card, Chip, ChipScroll } from '@/components/ui';
import { formatRecentDay, getDaysAgo, isSameDay, useNow } from '@/lib/dates';

const DAYS_BACK = 14;

type DayPickerProps = {
  label: string;
  selected: Date | number;
  onPick: (date: Date, daysAgo: number) => void;
};

export function DayPicker(props: DayPickerProps) {
  return (
    <Card>
      <DayChips {...props} />
    </Card>
  );
}

/** The day picker without its own card, for use inside another one. */
export function DayChips({ label, selected, onPick }: DayPickerProps) {
  const now = useNow();
  return (
    <>
      <ThemedText type="small" themeColor="muted">
        {label}
      </ThemedText>
      <ChipScroll>
        {Array.from({ length: DAYS_BACK }, (_, daysAgo) => {
          const date = getDaysAgo(now, daysAgo);
          return (
            <Chip
              key={daysAgo}
              label={formatRecentDay(date, now)}
              selected={isSameDay(date, selected)}
              onPress={() => onPick(date, daysAgo)}
            />
          );
        })}
      </ChipScroll>
    </>
  );
}
