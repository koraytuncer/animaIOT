import { BottomSheet } from 'panelui-native';
import { Row, Section } from './Section';

export interface SheetAction {
  label: string;
  onPress: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

interface ActionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  actions: SheetAction[];
}

/**
 * Bir kaydın işlemleri — satıra dokununca alttan açılan sayfa. Açılır menü / üç nokta yerine:
 * başparmak hizasında, büyük dokunma alanlı satırlar; geri alınamaz işlem kırmızı ve en altta.
 */
export function ActionSheet({ open, onOpenChange, title, actions }: ActionSheetProps) {
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheet.Content>
        <BottomSheet.Header title={title} />
        <BottomSheet.Body>
          <Section tone="sunken">
            {actions.map((action) => (
              <Row
                key={action.label}
                title={action.label}
                tone={action.destructive ? 'destructive' : 'default'}
                disabled={action.disabled}
                onPress={() => {
                  onOpenChange(false);
                  action.onPress();
                }}
              />
            ))}
          </Section>
        </BottomSheet.Body>
      </BottomSheet.Content>
    </BottomSheet>
  );
}
