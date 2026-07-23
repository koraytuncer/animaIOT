import { useLocalSearchParams } from 'expo-router';
import { AnimalFormContainer } from '@/features/animals/containers/AnimalFormContainer';

export default function AnimalEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AnimalFormContainer animalId={id} />;
}
