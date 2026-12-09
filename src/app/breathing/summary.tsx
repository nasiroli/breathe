import { router } from 'expo-router';

import { SessionSummary } from '@/components/sessions/SessionSummary';
import { useSummaryStore } from '@/stores/summaryStore';

export default function BreathingSummaryScreen() {
  const summary = useSummaryStore((s) => s.last);
  return (
    <SessionSummary
      summary={summary}
      onDone={() => router.replace('/(tabs)')}
      onJournal={() => router.push('/journal/create')}
    />
  );
}
