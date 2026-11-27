import { Stack } from 'expo-router';
import { useStackScreenOptions } from './Screen';

/** Her sekmenin kendi native Stack'i — sekme kökü native (büyük) başlığını buradan alır. */
export function TabStack() {
  const screenOptions = useStackScreenOptions();
  return <Stack screenOptions={screenOptions} />;
}
