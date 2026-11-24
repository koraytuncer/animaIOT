import { useThemeColors } from '@/lib/colors';
import { FIELD_CLASS } from '@/lib/styles';
import { cn } from '@/lib/utils';
import { forwardRef } from 'react';
import { Platform, TextInput, type TextInputProps } from 'react-native';

const Input = forwardRef<TextInput, TextInputProps & { className?: string }>(
  ({ className, ...props }, ref) => {
    const colors = useThemeColors();

    return (
      <TextInput
        ref={ref}
        placeholderTextColor={colors.mutedForeground}
        className={cn(
          FIELD_CLASS,
          'text-foreground font-geist flex w-full min-w-0 flex-row items-center py-1 text-base leading-5',
          props.editable === false &&
            cn(
              'opacity-50',
              Platform.select({ web: 'disabled:pointer-events-none disabled:cursor-not-allowed' }),
            ),
          Platform.select({
            web: cn(
              'selection:bg-primary selection:text-primary-foreground outline-none md:text-sm',
              'focus-visible:border-ring',
              'aria-invalid:border-destructive',
            ),
          }),
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

export { Input };
