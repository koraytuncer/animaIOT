import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DeviceFormDialog } from './DeviceFormDialog';

function renderDialog(open: boolean, onCreate = vi.fn()) {
  const props = { onOpenChange: vi.fn(), onCreate, showTrigger: false };
  const view = render(<DeviceFormDialog open={open} {...props} />);
  return {
    ...view,
    onCreate,
    setOpen: (next: boolean) => view.rerender(<DeviceFormDialog open={next} {...props} />),
  };
}

const deviceCodeInput = () => screen.getByLabelText('Cihaz Kodu');
const pairingCodeInput = () => screen.getByLabelText('Aktivasyon Kodu');

describe('DeviceFormDialog', () => {
  it('aktivasyon kodunu büyük harfe çevirip gönderir', async () => {
    const user = userEvent.setup();
    const { onCreate } = renderDialog(true);

    await user.type(deviceCodeInput(), 'DEV-001');
    await user.type(pairingCodeInput(), 'ab12cd');
    await user.click(screen.getByRole('button', { name: 'Cihazı Ekle' }));

    expect(onCreate).toHaveBeenCalledWith({ deviceCode: 'DEV-001', pairingCode: 'AB12CD' });
  });

  it('geçersiz formda gönderim yapmaz ve doğrulama mesajlarını gösterir', async () => {
    const user = userEvent.setup();
    const { onCreate } = renderDialog(true);

    await user.click(screen.getByRole('button', { name: 'Cihazı Ekle' }));

    expect(await screen.findByText('Cihaz kodunu girin')).toBeInTheDocument();
    expect(screen.getByText('6 haneli aktivasyon kodunu girin')).toBeInTheDocument();
    expect(onCreate).not.toHaveBeenCalled();
  });

  it('kapanıp yeniden açılınca formu sıfırlar (reset açılışta yapılır)', async () => {
    const user = userEvent.setup();
    const { setOpen } = renderDialog(true);

    await user.type(deviceCodeInput(), 'DEV-001');
    expect(deviceCodeInput()).toHaveValue('DEV-001');

    setOpen(false);
    setOpen(true);

    expect(await screen.findByLabelText('Cihaz Kodu')).toHaveValue('');
    expect(pairingCodeInput()).toHaveValue('');
  });
});
