import { Button, Dialog } from 'panelui-native';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel: string;
  /** Geri alınamaz eylem (sil, çıkış) — onay butonu `destructive` varyantında. */
  destructive?: boolean;
  onConfirm: () => void;
}

/**
 * Onay diyaloğu — PanelUI `Dialog`. `confirm(...)` ile açılır; `dialog` ekranda bir kez render edilir.
 * (Native `Alert.alert` web önizlemede çalışmadığı için onaylar PanelUI diyaloğuyla verilir.)
 * Seçenekler kapanışta silinmez — çıkış animasyonu boyunca metin yerinde kalır.
 */
export function useConfirm() {
  const { t } = useTranslation('common');
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions | null>(null);

  const confirm = useCallback((next: ConfirmOptions) => {
    setOptions(next);
    setOpen(true);
  }, []);

  const dialog = (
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
  );

  return { confirm, dialog };
}
