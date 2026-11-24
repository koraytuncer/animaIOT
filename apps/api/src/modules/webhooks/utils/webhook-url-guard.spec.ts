import {
  isBlockedAddress,
  parseWebhookUrl,
  resolveWebhookTarget,
  UnsafeWebhookUrlError,
} from './webhook-url-guard';
import { computeWebhookBackoffMs } from '../services/webhook-dispatcher.service';

const STRICT = { allowHttp: false, allowPrivate: false };
const DEV = { allowHttp: true, allowPrivate: true };

describe('isBlockedAddress', () => {
  it.each([
    '127.0.0.1',
    '127.255.255.254',
    '10.0.0.5',
    '172.16.0.1',
    '172.31.255.255',
    '192.168.1.10',
    '169.254.169.254', // bulut metadata
    '100.64.0.1',
    '0.0.0.0',
    '224.0.0.1',
    '255.255.255.255',
    '::1',
    '::',
    'fe80::1',
    'fc00::1',
    'fd12:3456:789a::1',
    'ff02::1',
    '::ffff:127.0.0.1',
    '::ffff:10.0.0.1',
    '::ffff:a9fe:a9fe', // 169.254.169.254 (hex)
    '64:ff9b::7f00:1', // NAT64 → 127.0.0.1
    '2001:db8::1',
    'not-an-ip',
  ])('%s engellenir', (address) => {
    expect(isBlockedAddress(address)).toBe(true);
  });

  it.each([
    '8.8.8.8',
    '1.1.1.1',
    '172.15.255.255',
    '172.32.0.1',
    '192.167.1.1',
    '2606:4700:4700::1111',
    '::ffff:8.8.8.8',
  ])('%s genel adrestir', (address) => {
    expect(isBlockedAddress(address)).toBe(false);
  });
});

describe('parseWebhookUrl', () => {
  it('https genel adresi kabul eder', () => {
    expect(parseWebhookUrl('https://hooks.example.com/in', STRICT).hostname).toBe(
      'hooks.example.com',
    );
  });

  it.each([
    ['http://hooks.example.com/in', 'https is required'],
    ['ftp://hooks.example.com/in', 'unsupported protocol'],
    ['file:///etc/passwd', 'unsupported protocol'],
    ['https://user:pass@hooks.example.com/', 'credentials'],
    ['https://localhost/hook', 'localhost'],
    ['https://api.localhost/hook', 'localhost'],
    ['https://127.0.0.1/hook', 'not publicly routable'],
    ['https://169.254.169.254/latest/meta-data', 'not publicly routable'],
    ['https://[::1]/hook', 'not publicly routable'],
    ['https://192.168.1.5:8443/hook', 'not publicly routable'],
    ['not a url', 'invalid URL'],
  ])('%s reddedilir', (url, reason) => {
    expect(() => parseWebhookUrl(url, STRICT)).toThrow(UnsafeWebhookUrlError);
    expect(() => parseWebhookUrl(url, STRICT)).toThrow(reason);
  });

  it('gelistirme politikasinda http ve localhost kabul edilir', () => {
    expect(() => parseWebhookUrl('http://localhost:3001/hook', DEV)).not.toThrow();
    expect(() => parseWebhookUrl('http://127.0.0.1:3001/hook', DEV)).not.toThrow();
  });
});

describe('resolveWebhookTarget', () => {
  const resolver = (records: Array<{ address: string; family: number }>) => () =>
    Promise.resolve(records);

  it('genel adrese cozulen hostu kabul eder ve adresi pinler', async () => {
    const target = await resolveWebhookTarget(
      'https://hooks.example.com/in',
      STRICT,
      resolver([{ address: '93.184.216.34', family: 4 }]),
    );
    expect(target.address).toBe('93.184.216.34');
    expect(target.family).toBe(4);
  });

  it('ic adrese cozulen hostu reddeder (DNS ile SSRF)', async () => {
    await expect(
      resolveWebhookTarget(
        'https://internal.example.com/in',
        STRICT,
        resolver([{ address: '10.0.0.7', family: 4 }]),
      ),
    ).rejects.toThrow(UnsafeWebhookUrlError);
  });

  it('adreslerden biri bile ic adresse reddeder', async () => {
    await expect(
      resolveWebhookTarget(
        'https://mixed.example.com/in',
        STRICT,
        resolver([
          { address: '93.184.216.34', family: 4 },
          { address: '169.254.169.254', family: 4 },
        ]),
      ),
    ).rejects.toThrow('non-public');
  });

  it('cozulemeyen hostu reddeder', async () => {
    await expect(
      resolveWebhookTarget('https://nope.example.com/in', STRICT, () =>
        Promise.reject(new Error('ENOTFOUND')),
      ),
    ).rejects.toThrow('could not be resolved');
  });

  it('IP-literal hedefte DNS cozumu yapmaz', async () => {
    const neverCalled = jest.fn();
    const target = await resolveWebhookTarget('https://8.8.8.8/hook', STRICT, neverCalled);
    expect(neverCalled).not.toHaveBeenCalled();
    expect(target.address).toBe('8.8.8.8');
  });

  it('gelistirme politikasinda ic adrese izin verir', async () => {
    const target = await resolveWebhookTarget(
      'http://my-listener.test:3001/hook',
      DEV,
      resolver([{ address: '127.0.0.1', family: 4 }]),
    );
    expect(target.address).toBe('127.0.0.1');
  });
});

describe('computeWebhookBackoffMs', () => {
  const noJitter = () => 0.5; // carpan = 1.0

  it('deneme sayisiyla ustel artar', () => {
    expect(computeWebhookBackoffMs(1, 30_000, noJitter)).toBe(30_000);
    expect(computeWebhookBackoffMs(2, 30_000, noJitter)).toBe(60_000);
    expect(computeWebhookBackoffMs(3, 30_000, noJitter)).toBe(120_000);
  });

  it('bir saat ile sinirlidir', () => {
    expect(computeWebhookBackoffMs(20, 30_000, noJitter)).toBe(60 * 60 * 1000);
  });

  it('jitter +/- %20 araligindadir', () => {
    expect(computeWebhookBackoffMs(1, 10_000, () => 0)).toBe(8_000);
    expect(computeWebhookBackoffMs(1, 10_000, () => 1)).toBe(12_000);
  });
});
