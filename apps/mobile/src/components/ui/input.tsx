import { forwardRef } from 'react';
import { TextInput, type TextInputProps } from 'react-native';
import { useThemeColors } from '@/lib/colors';
import { cn } from '@/lib/utils';

export const Input = forwardRef<TextInput, TextInputProps & { className?: string }>(
  ({ className, ...props }, ref) => {
    // RN placeholderTextColor className/CSS değişkenini çözemez; gerçek renk değeri gerekir.
    const colors = useThemeColors();
    return (
      <TextInput
        ref={ref}
        placeholderTextColor={colors.mutedForeground}
        className={cn(
          'h-11 rounded-md border border-input bg-background px-3 text-base text-foreground',
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';
