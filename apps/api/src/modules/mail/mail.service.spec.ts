import { MailNotConfiguredError, MailService } from './mail.service';
import { escapeHtml, renderMailHtml } from './mail-layout';

describe('MailService', () => {
  const baseSettings = {
    host: 'smtp.example.com',
    port: 587,
    secure: true,
    user: 'mailer',
    password: 'encrypted',
    fromAddress: 'noreply@example.com',
    fromName: 'AnimaIOT',
  };

  function setup(settings: Partial<typeof baseSettings> | null) {
    const smtpSettingsModel = {
      findOne: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(settings === null ? null : { ...baseSettings, ...settings }),
      }),
    };
    const crypto = { decrypt: jest.fn().mockReturnValue('plain-password') };
    const service = new MailService(smtpSettingsModel as never, crypto as never);
    return { service, crypto };
  }

  it.each([
    ['kayıt yok', null],
    ['host boş', { host: '' }],
    ['gönderici adresi boş', { fromAddress: '  ' }],
  ])('%s: yapılandırılmamış sayılır ve gönderim reddedilir', async (_label, settings) => {
    const { service } = setup(settings);
    await expect(service.isConfigured()).resolves.toBe(false);
    await expect(service.send({ to: 'a@b.c', subject: 's', text: 't' })).rejects.toBeInstanceOf(
      MailNotConfiguredError,
    );
  });

  it('587 + SSL/TLS: STARTTLS zorunlu, parola çözülür', () => {
    const { service, crypto } = setup({});
    const options = service.buildTransportOptions(baseSettings);
    expect(options).toMatchObject({
      host: 'smtp.example.com',
      port: 587,
      secure: false,
      requireTLS: true,
      auth: { user: 'mailer', pass: 'plain-password' },
    });
    expect(crypto.decrypt).toHaveBeenCalledWith('encrypted');
  });

  it('465: doğrudan TLS', () => {
    const { service } = setup({});
    const options = service.buildTransportOptions({ ...baseSettings, port: 465 });
    expect(options).toMatchObject({ secure: true, requireTLS: false });
  });

  it('kullanıcı adı yoksa kimlik doğrulama yapılmaz', () => {
    const { service } = setup({});
    const options = service.buildTransportOptions({ ...baseSettings, user: '', secure: false });
    expect(options.auth).toBeUndefined();
    expect(options.requireTLS).toBe(false);
  });
});

describe('mail-layout', () => {
  it('kullanıcı girdisini HTML\'e escape ederek yazar', () => {
    const html = renderMailHtml({
      lang: 'tr',
      paragraphs: ['Merhaba <script>alert(1)</script>'],
      action: { label: 'Aç', url: 'https://x.test/?a=1&b="2"', hint: 'ipucu' },
      footer: 'f',
    });
    expect(html).not.toContain('<script>');
    expect(html).toContain(escapeHtml('<script>alert(1)</script>'));
    expect(html).toContain('href="https://x.test/?a=1&amp;b=&quot;2&quot;"');
  });
});
