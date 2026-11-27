import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface FarmState {
  /** Aktif çiftlik. İlk sürümde tekil "çiftlik değiştir" ekranı yok — ilk çiftlik varsayılan. */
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
    {
      name: 'animaiot-active-farm',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
