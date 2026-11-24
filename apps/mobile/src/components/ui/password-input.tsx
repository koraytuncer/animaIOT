import { Eye, EyeOff } from 'lucide-react-native';
import { forwardRef, useState } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '@/lib/colors';
import { FIELD_CLASS } from '@/lib/styles';
import { cn } from '@/lib/utils';
import { Icon } from './icon';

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
          className={cn(FIELD_CLASS, 'text-foreground font-geist pr-11 text-base', className)}
          {...props}
        />
        <Pressable
          onPress={() => setVisible((v) => !v)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={visible ? t('password.hide') : t('password.show')}
          className="absolute right-3"
        >
          <Icon as={visible ? EyeOff : Eye} size={20} className="text-muted-foreground" />
        </Pressable>
      </View>
    );
  },
);
PasswordInput.displayName = 'PasswordInput';
