import { create } from 'zustand';

import type { FinishedSession } from '@/services/sessions/sessionService';

type SummaryStore = {
  last: FinishedSession | null;
  setLast: (summary: FinishedSession | null) => void;
};

export const useSummaryStore = create<SummaryStore>((set) => ({
  last: null,
  setLast: (last) => set({ last }),
}));
