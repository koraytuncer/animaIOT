import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FarmState {
  /** Sidebar'daki switcher'dan seçilen aktif çiftlik. */
  activeFarmId: string | null;
  /** Kullanıcı çiftlik değiştirdiğinde ana içerik üstü loading. */
  isFarmSwitching: boolean;
  farmSwitchStartedAt: number | null;
  setActiveFarm: (farmId: string) => void;
  startFarmSwitch: () => void;
  finishFarmSwitch: () => void;
  clear: () => void;
}

export const useFarmStore = create<FarmState>()(
  persist(
    (set) => ({
      activeFarmId: null,
      isFarmSwitching: false,
      farmSwitchStartedAt: null,
      setActiveFarm: (farmId) => set({ activeFarmId: farmId }),
      startFarmSwitch: () =>
        set({ isFarmSwitching: true, farmSwitchStartedAt: Date.now() }),
      finishFarmSwitch: () =>
        set({ isFarmSwitching: false, farmSwitchStartedAt: null }),
      clear: () =>
        set({
          activeFarmId: null,
          isFarmSwitching: false,
          farmSwitchStartedAt: null,
        }),
    }),
    {
      name: 'animaiot-active-farm',
      partialize: (state) => ({ activeFarmId: state.activeFarmId }),
    },
  ),
);
