import { isPrivateIp, isSafeWebhookUrl } from './is-webhook-url.decorator';

describe('isSafeWebhookUrl', () => {
  describe('production', () => {
    const check = (url: unknown) => isSafeWebhookUrl(url, true);

    it('herkese açık https adreslerini kabul eder', () => {
      expect(check('https://example.com/hooks/animaiot')).toBe(true);
      expect(check('https://hooks.partner.io:8443/x?y=1')).toBe(true);
      expect(check('https://8.8.8.8/hook')).toBe(true);
    });

    it.each([
      'http://example.com/hook',
      'https://localhost/hook',
      'https://app.localhost/hook',
      'https://127.0.0.1/hook',
      'https://10.0.0.5/hook',
      'https://172.16.4.1/hook',
      'https://192.168.1.10/hook',
      'https://169.254.169.254/latest/meta-data',
      'https://[::1]/hook',
      'https://[fd00::1]/hook',
      'https://[::ffff:10.0.0.1]/hook',
      'https://redis/hook',
      'https://db.internal/hook',
      'https://printer.local/hook',
      'https://user:pass@example.com/hook',
      'ftp://example.com/hook',
      'not a url',
      '',
    ])('%s reddedilir', (url) => {
      expect(check(url)).toBe(false);
    });

    it('string olmayan değerleri reddeder', () => {
      expect(check(undefined)).toBe(false);
      expect(check(42)).toBe(false);
    });
  });

  it('geliştirme ortamında http ve localhost\'a izin verir (simülatör dinleyicisi)', () => {
    expect(isSafeWebhookUrl('http://localhost:4000/webhook', false)).toBe(true);
    expect(isSafeWebhookUrl('ftp://localhost/webhook', false)).toBe(false);
  });
});

describe('isPrivateIp', () => {
  it('özel ve genel adresleri ayırır', () => {
    expect(isPrivateIp('10.1.2.3')).toBe(true);
    expect(isPrivateIp('100.64.0.1')).toBe(true);
    expect(isPrivateIp('172.32.0.1')).toBe(false);
    expect(isPrivateIp('1.1.1.1')).toBe(false);
    expect(isPrivateIp('fe80::1')).toBe(true);
    expect(isPrivateIp('2606:4700:4700::1111')).toBe(false);
  });
});
