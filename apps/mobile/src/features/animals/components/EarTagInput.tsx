import { Check, LoaderCircle, X } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { FormMessage, Icon, Input } from '@/components/ui';
import { cn } from '@/lib/utils';
import { animalsService } from '../services/animalsService';

type Status = 'idle' | 'checking' | 'available' | 'taken';

interface EarTagInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  excludeId?: string;
  disabled?: boolean;
}

export function EarTagInput({ value, onChange, onBlur, excludeId, disabled }: EarTagInputProps) {
  const { t } = useTranslation('animals');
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

  function handleChange(val: string) {
    onChange(val);
    if (status !== 'idle' && status !== 'checking') setStatus('idle');
  }

  return (
    <View className="gap-1">
      <View className="relative">
        <Input
          value={value}
          onChangeText={handleChange}
          onBlur={() => checkEarTag(value)}
          editable={!disabled}
          placeholder={t('earTagPlaceholder')}
          className={cn(
            'pr-10',
            status === 'taken' && 'border-destructive',
            status === 'available' && 'border-success',
          )}
        />
        <View className="absolute bottom-0 right-3 top-0 justify-center">
          {status === 'checking' && (
            <Icon as={LoaderCircle} size={16} className="animate-spin text-muted-foreground" />
          )}
          {status === 'available' && <Icon as={Check} size={16} className="text-success" />}
          {status === 'taken' && <Icon as={X} size={16} className="text-destructive" />}
        </View>
      </View>
      {status === 'taken' ? <FormMessage>{t('earTagExists')}</FormMessage> : null}
    </View>
  );
}
