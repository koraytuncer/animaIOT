import { Frame } from 'panelui-native';

/**
 * Salt okunur bilgi satırı — `Frame.Panel` içinde kullanılır (ayırıcıyı panel koyar).
 * İki satır: etiket başlıkta, değer açıklamada; uzun değer (e-posta) etiketi ezmez.
 */
export function InfoRow({ label, value }: { label: string; value?: string | null }) {
  const display = value || '—';

  return (
    <Frame.Row accessible accessibilityLabel={`${label}: ${display}`}>
      <Frame.Content>
        <Frame.Description>{label}</Frame.Description>
        <Frame.Title>{display}</Frame.Title>
      </Frame.Content>
    </Frame.Row>
  );
}
