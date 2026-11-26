import { CheckIcon, Input, Spinner, XIcon } from 'panelui-native';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCSSVariable } from 'uniwind';
import { animalsService } from '../services/animalsService';

type Status = 'idle' | 'checking' | 'available' | 'taken';

interface EarTagInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Form doğrulama hatası (zod); "küpe kayıtlı" uyarısı bunun yerine geçer. */
  errorMessage?: string;
  excludeId?: string;
  disabled?: boolean;
}

/**
 * Küpe no alanı — odaktan çıkınca benzersizlik sunucuda kontrol edilir. PanelUI `Input`:
 * durum alanın içinde (`endContent`: Spinner / onay / çarpı), çakışma `errorMessage` ile.
 */
export function EarTagInput({ label, value, onChange, onBlur, errorMessage, excludeId, disabled }: EarTagInputProps) {
  const { t } = useTranslation('animals');
  const [success, destructive] = useCSSVariable(['--color-success', '--color-destructive']) as (
    | string
    | undefined
  )[];
  const [status, setStatus] = useState<Status>('idle');
  const lastChecked = useRef('');

  const checkEarTag = useCallback(
    async (earTag: string) => {
      const trimmed = earTag.trim();
      if (!trimmed || trimmed === lastChecked.current) {
        onBlur?.();
        return;
      }

      lastChecked.current = trimmed;
      setStatus('checking');

      try {
        const { exists } = await animalsService.checkEarTag(trimmed, excludeId);
        setStatus(exists ? 'taken' : 'available');
      } catch {
        setStatus('idle');
      }

      onBlur?.();
    },
    [excludeId, onBlur],
  );

  function handleChange(next: string) {
    onChange(next);
    if (status !== 'idle' && status !== 'checking') setStatus('idle');
  }

  const endContent =
    status === 'checking' ? (
      <Spinner size="sm" />
    ) : status === 'available' ? (
      <CheckIcon size={16} color={success} />
    ) : status === 'taken' ? (
      <XIcon size={16} color={destructive} />
    ) : undefined;

  return (
    <Input
      label={label}
      value={value}
      onChangeText={handleChange}
      onBlur={() => void checkEarTag(value)}
      editable={!disabled}
      disabled={disabled}
      placeholder={t('earTagPlaceholder')}
      errorMessage={status === 'taken' ? t('earTagExists') : errorMessage}
      endContent={endContent}
      interactiveContent={false}
      avoidKeyboard
    />
  );
}
