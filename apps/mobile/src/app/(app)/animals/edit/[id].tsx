import { useLocalSearchParams } from 'expo-router';
import { AnimalFormContainer } from '@/features/animals/containers/AnimalFormContainer';
import { ModalPortalScope } from '@/ui';

export default function AnimalEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // Native modal: Select sheet'leri modalın içinde açılsın diye kendi portal kapsamı var.
  return (
    <ModalPortalScope>
      <AnimalFormContainer animalId={id} />
    </ModalPortalScope>
  );
}
