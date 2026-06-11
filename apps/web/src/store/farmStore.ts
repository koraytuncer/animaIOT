import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FarmState {
  /** Sidebar'daki switcher'dan seçilen aktif çiftlik. */
  activeFarmId: string | null;
  setActiveFarm: (farmId: string) => void;
  clear: () => void;
}

export const useFarmStore = create<FarmState>()(
  persist(
    (set) => ({
      activeFarmId: null,
      setActiveFarm: (farmId) => set({ activeFarmId: farmId }),
      clear: () => set({ activeFarmId: null }),
    }),
    { name: 'animalot-active-farm' },
  ),
);
