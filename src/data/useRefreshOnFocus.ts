import { useFocusEffect } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

/**
 * Local SQLite reads are cheap, so refreshing every screen when it regains
 * focus keeps lists and stats in sync without manual `useEffect` plumbing.
 */
export function useRefreshOnFocus() {
  const client = useQueryClient();
  useFocusEffect(
    useCallback(() => {
      void client.invalidateQueries({ refetchType: 'active' });
    }, [client]),
  );
}
