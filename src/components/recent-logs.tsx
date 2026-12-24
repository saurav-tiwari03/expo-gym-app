import { router } from 'expo-router';

import { Badge, LinkRow, List } from '@/components/ui';
import { formatRecentDay, useNow } from '@/lib/dates';
import type { RecentLog } from '@/lib/recent';

export function RecentLogs({ logs }: { logs: RecentLog[] }) {
  const now = useNow();
  return (
    <List>
      {logs.map((log) => {
        const day = formatRecentDay(log.loggedAt, now);
        const isFood = log.kcal !== undefined;
        return (
        <LinkRow
          key={log.id}
          left={<Badge icon={log.kind === 'workout' ? 'dumbbell' : 'lunch'} size={36} />}
          title={log.title}
          detail={isFood && day !== 'Today' ? `${day} · ${log.detail}` : log.detail}
          value={isFood ? `${log.kcal?.toLocaleString()} kcal` : day}
          onPress={() => router.push(log.href)}
        />
        );
      })}
    </List>
  );
}
