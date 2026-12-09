import { router } from 'expo-router';

import { SessionSummary } from '@/components/sessions/SessionSummary';
import { useSummaryStore } from '@/stores/summaryStore';

export default function SleepSummaryScreen() {
  const summary = useSummaryStore((s) => s.last);
  return (
    <SessionSummary
      summary={summary}
      onDone={() => router.replace('/sleep')}
      onJournal={() => router.push('/journal/create')}
      doneLabel="Back to sleep sounds"
    />
  );
}
