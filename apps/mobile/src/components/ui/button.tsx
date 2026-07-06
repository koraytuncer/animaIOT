import { cva, type VariantProps } from 'class-variance-authority';
import { Children, isValidElement } from 'react';
import { ActivityIndicator, Pressable, type PressableProps } from 'react-native';
import { cn } from '@/lib/utils';
import { Text } from './text';

const buttonVariants = cva('flex-row items-center justify-center gap-2 rounded-md', {
  variants: {
    variant: {
      default: 'bg-primary active:opacity-90',
      destructive: 'bg-destructive active:opacity-90',
      outline: 'border border-border bg-background active:bg-accent',
      secondary: 'bg-secondary active:opacity-80',
      ghost: 'active:bg-accent',
    },
    size: {
      default: 'h-11 px-4',
      sm: 'h-9 px-3',
      lg: 'h-12 px-6',
      icon: 'h-10 w-10',
    },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});

const textVariants = cva('text-sm font-medium', {
  variants: {
    variant: {
      default: 'text-primary-foreground',
      destructive: 'text-white',
      outline: 'text-foreground',
      secondary: 'text-secondary-foreground',
      ghost: 'text-foreground',
    },
  },
  defaultVariants: { variant: 'default' },
});

interface ButtonProps
  extends Omit<PressableProps, 'children'>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Button({
  className,
  variant,
  size,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      className={cn(buttonVariants({ variant, size, className }), isDisabled && 'opacity-50')}
      disabled={isDisabled}
      {...props}
    >
      {loading && (
        <ActivityIndicator size="small" color={variant === 'outline' || variant === 'ghost' ? '#000' : '#fff'} />
      )}
      {/* Metin çocuklar (dizi içinde olsalar bile) otomatik Text'e sarılır; öğeler olduğu gibi geçer. */}
      {Children.map(children, (child) =>
        typeof child === 'string' || typeof child === 'number' ? (
          <Text className={cn(textVariants({ variant }))}>{child}</Text>
        ) : isValidElement(child) ? (
          child
        ) : null,
      )}
    </Pressable>
  );
}
