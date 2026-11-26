import { Button, EyeIcon, Input, type InputProps } from 'panelui-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EyeOffIcon } from '@/lib/icons';

/** Parola alanı — PanelUI `Input` (`secureTextEntry`) + alanın içinde göster/gizle butonu (`endContent`). */
export function PasswordInput(props: InputProps) {
  const { t } = useTranslation('common');
  const [visible, setVisible] = useState(false);

  return (
    <Input
      autoCapitalize="none"
      autoCorrect={false}
      {...props}
      secureTextEntry={!visible}
      endContent={
        <Button
          size="xs"
          variant="ghost"
          onPress={() => setVisible((value) => !value)}
          accessibilityLabel={visible ? t('password.hide') : t('password.show')}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon size={16} />}
        </Button>
      }
    />
  );
}
