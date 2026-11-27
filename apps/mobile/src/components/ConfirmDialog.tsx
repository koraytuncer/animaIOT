import { Button, Dialog } from 'panelui-native';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Platform } from 'react-native';

export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel: string;
  /** Geri alınamaz eylem (sil, çıkış) — onay butonu yıkıcı stilde. */
  destructive?: boolean;
  onConfirm: () => void;
}

/**
 * Onay — telefonda işletim sisteminin kendi uyarısı (`Alert.alert`). `confirm(...)` ile açılır.
 * Web önizlemede `Alert.alert` çalışmadığı için orada diyalog çizilir; `dialog` bu yüzden
 * ekranda bir kez render edilir (native'de boştur).
 */
export function useConfirm() {
  const { t } = useTranslation('common');
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions | null>(null);

  const confirm = useCallback(
    (next: ConfirmOptions) => {
      if (Platform.OS === 'web') {
        setOptions(next);
        setOpen(true);
        return;
      }
      Alert.alert(next.title, next.description, [
        { text: t('actions.cancel'), style: 'cancel' },
        {
          text: next.confirmLabel,
          style: next.destructive ? 'destructive' : 'default',
          onPress: next.onConfirm,
        },
      ]);
    },
    [t],
  );

  const dialog =
    Platform.OS === 'web' ? (
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content>
          <Dialog.Title>{options?.title ?? ''}</Dialog.Title>
          {options?.description ? <Dialog.Description>{options.description}</Dialog.Description> : null}
          <Dialog.Footer>
            <Dialog.Close>
              <Button variant="ghost">{t('actions.cancel')}</Button>
            </Dialog.Close>
            <Button
              variant={options?.destructive ? 'destructive' : 'primary'}
              onPress={() => {
                setOpen(false);
                options?.onConfirm();
              }}
            >
              {options?.confirmLabel ?? ''}
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog>
    ) : null;

  return { confirm, dialog };
}
