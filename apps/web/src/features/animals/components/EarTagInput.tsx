import { useState, useCallback, useRef } from 'react';
import { LoaderCircle, Check, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import i18n from '@/core/i18n';
import { animalsService } from '../services/animalsService';

type Status = 'idle' | 'checking' | 'available' | 'taken';

interface EarTagInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  excludeId?: string;
  disabled?: boolean;
  placeholder?: string;
}

export function EarTagInput({
  value,
  onChange,
  onBlur,
  excludeId,
  disabled,
  placeholder = i18n.t('animals:earTagPlaceholder'),
}: EarTagInputProps) {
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
    if (status !== 'idle' && status !== 'checking') {
      setStatus('idle');
    }
  }

  return (
    <div className="space-y-1">
      <div className="relative">
        <Input
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={() => checkEarTag(value)}
          disabled={disabled}
          placeholder={placeholder}
          className={cn(
            'pr-10',
            status === 'taken' && 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20',
            status === 'available' && 'border-green-500 focus-visible:border-green-500 focus-visible:ring-green-500/20',
          )}
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
          {status === 'checking' && (
            <LoaderCircle className="h-4 w-4 animate-spin text-muted-foreground" />
          )}
          {status === 'available' && (
            <Check className="h-4 w-4 text-green-500" />
          )}
          {status === 'taken' && (
            <X className="h-4 w-4 text-destructive" />
          )}
        </div>
      </div>
      {status === 'taken' && (
        <p className="text-sm text-destructive">
          {i18n.t('animals:earTagExists')}
        </p>
      )}
    </div>
  );
}
