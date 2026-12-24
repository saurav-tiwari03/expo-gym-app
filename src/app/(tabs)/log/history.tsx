import { RecentLogs } from '@/components/recent-logs';
import { Empty, Screen } from '@/components/ui';
import { useRecentLogs } from '@/lib/recent';

export default function AllLogsScreen() {
  const logs = useRecentLogs();
  return (
    <Screen>
      {logs.length > 0 ? <RecentLogs logs={logs} /> : <Empty>Nothing logged yet.</Empty>}
    </Screen>
  );
}
