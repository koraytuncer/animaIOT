import { Ionicons } from '@expo/vector-icons';
import { forwardRef, useState } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '@/lib/colors';
import { cn } from '@/lib/utils';

/** Göster/gizle butonlu şifre alanı — web'deki PasswordInput'un RN karşılığı. */
export const PasswordInput = forwardRef<TextInput, TextInputProps & { className?: string }>(
  ({ className, ...props }, ref) => {
    const colors = useThemeColors();
    const { t } = useTranslation('common');
    const [visible, setVisible] = useState(false);

    return (
      <View className="justify-center">
        <TextInput
          ref={ref}
          placeholderTextColor={colors.mutedForeground}
          secureTextEntry={!visible}
          autoCapitalize="none"
          className={cn(
            'h-11 rounded-md border border-input bg-background pl-3 pr-11 text-base text-foreground',
            className,
          )}
          {...props}
        />
        <Pressable
          onPress={() => setVisible((v) => !v)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={visible ? t('password.hide') : t('password.show')}
          className="absolute right-3"
        >
          <Ionicons
            name={visible ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color={colors.mutedForeground}
          />
        </Pressable>
      </View>
    );
  },
);
PasswordInput.displayName = 'PasswordInput';
