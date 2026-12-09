import { create } from 'zustand';

import { DEFAULT_SETTINGS } from '@/constants/app';
import { getDatabase } from '@/database';
import { getSettings, setSetting as setSettingRow, setSettings as setSettingsRows } from '@/database/repositories/settings';
import type { AppSettings } from '@/types';

type AppStore = {
  settings: AppSettings;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<void>;
  updateSettings: (values: Partial<AppSettings>) => Promise<void>;
};

export const useAppStore = create<AppStore>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  hydrated: false,
  hydrate: async () => {
    const db = await getDatabase();
    const settings = await getSettings(db);
    set({ settings, hydrated: true });
  },
  updateSetting: async (key, value) => {
    const previous = get().settings;
    set({ settings: { ...previous, [key]: value } });
    try {
      const db = await getDatabase();
      await setSettingRow(db, key, value);
    } catch (error) {
      // Roll the optimistic update back if persistence failed.
      set({ settings: previous });
      throw error;
    }
  },
  updateSettings: async (values) => {
    const previous = get().settings;
    set((state) => ({ settings: { ...state.settings, ...values } }));
    try {
      const db = await getDatabase();
      await setSettingsRows(db, values);
    } catch (error) {
      set({ settings: previous });
      throw error;
    }
  },
}));
