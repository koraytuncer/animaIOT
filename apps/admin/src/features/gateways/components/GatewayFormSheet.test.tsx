import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TooltipProvider } from '@repo/ui';
import type { Gateway } from '../types/gatewayTypes';
import { GatewayFormSheet } from './GatewayFormSheet';

const gateway = {
  _id: 'g1',
  gatewayCode: 'GW-042',
  name: 'Kuzey Ahır',
  frequency: 433,
  status: 'online',
  signalQuality: 80,
  connectedDeviceCount: 3,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
} as Gateway;

function renderSheet(props: { open: boolean; gateway?: Gateway | null }) {
  const handlers = { onOpenChange: vi.fn(), onCreate: vi.fn(), onUpdate: vi.fn() };
  // FieldLabel ipucu Tooltip kullanır — uygulamada sağlayıcı kök layout'tadır.
  const view = render(<GatewayFormSheet {...handlers} {...props} />, { wrapper: TooltipProvider });
  return {
    ...handlers,
    rerender: (next: { open: boolean; gateway?: Gateway | null }) =>
      view.rerender(<GatewayFormSheet {...handlers} {...next} />),
  };
}

const codeInput = () => screen.getByPlaceholderText('GW-001');
const nameInput = () => screen.getByPlaceholderText('Ana İstasyon');

describe('GatewayFormSheet', () => {
  it('yeni kayıtta varsayılanlarla açılır ve onCreate çağırır', async () => {
    const user = userEvent.setup();
    const { onCreate, onUpdate } = renderSheet({ open: true });

    expect(codeInput()).toHaveValue('');
    await user.type(codeInput(), 'GW-100');
    await user.type(nameInput(), 'Güney');
    await user.click(screen.getByRole('button', { name: 'Kaydet' }));

    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({ gatewayCode: 'GW-100', name: 'Güney', frequency: 868 }),
    );
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it('zorunlu alanlar boşken gönderim yapmaz', async () => {
    const user = userEvent.setup();
    const { onCreate } = renderSheet({ open: true });

    await user.click(screen.getByRole('button', { name: 'Kaydet' }));

    expect(await screen.findByText('Gateway kodu zorunlu')).toBeInTheDocument();
    expect(onCreate).not.toHaveBeenCalled();
  });

  it('düzenlemede kayıtla dolar; yeni kayıt için yeniden açılınca sıfırlanır', async () => {
    const user = userEvent.setup();
    const { rerender, onUpdate } = renderSheet({ open: true, gateway });

    expect(codeInput()).toHaveValue('GW-042');
    expect(codeInput()).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Kaydet' }));
    expect(onUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ gatewayCode: 'GW-042', name: 'Kuzey Ahır', frequency: 433 }),
    );

    rerender({ open: false, gateway });
    rerender({ open: true, gateway: null });

    expect(await screen.findByPlaceholderText('GW-001')).toHaveValue('');
    expect(nameInput()).toHaveValue('');
  });
});
