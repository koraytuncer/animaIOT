import { AnimalFormContainer } from '@/features/animals/containers/AnimalFormContainer';
import { ModalPortalScope } from '@/ui';

export default function AnimalNewScreen() {
  // Native modal: Select sheet'leri modalın içinde açılsın diye kendi portal kapsamı var.
  return (
    <ModalPortalScope>
      <AnimalFormContainer />
    </ModalPortalScope>
  );
}
