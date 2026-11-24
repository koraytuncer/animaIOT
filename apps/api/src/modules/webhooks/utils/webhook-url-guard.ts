import { lookup as dnsLookup } from 'dns/promises';
import { isIP } from 'net';

/**
 * Webhook hedef adresi SSRF korumasi.
 *
 * Kiraci (partner) veya admin tarafindan girilen URL'ye API sunucusu POST atar; kontrol
 * edilmezse localhost, bulut metadata servisi (169.254.169.254) veya ic ag adresleri
 * hedeflenebilir. Kurallar:
 *  - yalnizca http(s); production'da yalnizca https
 *  - URL icinde kullanici adi/parola yok
 *  - hostname'in cozuldugu TUM adresler genel (public) olmali
 * Cozulen adres baglantiya "pin"lenir (bkz. dispatcher) — DNS rebinding ile kontrol
 * sonrasi farkli bir adrese gidilemez.
 */
export class UnsafeWebhookUrlError extends Error {
  constructor(public readonly reason: string) {
    super(`Unsafe webhook URL: ${reason}`);
    this.name = 'UnsafeWebhookUrlError';
  }
}

export interface WebhookUrlPolicy {
  /** http:// seması kabul edilsin mi (production'da false). */
  allowHttp: boolean;
  /** Ozel/loopback adresler kabul edilsin mi (yalnizca lokal gelistirme). */
  allowPrivate: boolean;
}

export interface ResolvedWebhookTarget {
  url: URL;
  /** Baglantinin kurulacagi dogrulanmis IP. */
  address: string;
  family: 4 | 6;
}

type Resolver = (hostname: string) => Promise<Array<{ address: string; family: number }>>;

const defaultResolver: Resolver = (hostname) =>
  dnsLookup(hostname, { all: true, verbatim: true });

function ipv4ToInt(address: string): number {
  return address
    .split('.')
    .reduce((acc, octet) => ((acc << 8) + Number(octet)) >>> 0, 0);
}

function inV4Range(address: string, base: string, prefix: number): boolean {
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  return (ipv4ToInt(address) & mask) === (ipv4ToInt(base) & mask);
}

/** Genel internete ait OLMAYAN IPv4 bloklari. */
const BLOCKED_V4: Array<[string, number]> = [
  ['0.0.0.0', 8], // "bu ag"
  ['10.0.0.0', 8], // ozel
  ['100.64.0.0', 10], // CGNAT
  ['127.0.0.0', 8], // loopback
  ['169.254.0.0', 16], // link-local + bulut metadata
  ['172.16.0.0', 12], // ozel
  ['192.0.0.0', 24], // IETF protokol atamalari
  ['192.0.2.0', 24], // dokumantasyon
  ['192.168.0.0', 16], // ozel
  ['198.18.0.0', 15], // benchmark
  ['198.51.100.0', 24], // dokumantasyon
  ['203.0.113.0', 24], // dokumantasyon
  ['224.0.0.0', 4], // multicast
  ['240.0.0.0', 4], // ayrilmis + broadcast
];

/** IPv6 adresini 8 adet 16-bit gruba acar; gecersizse null. */
function expandIpv6(address: string): number[] | null {
  let addr = address.toLowerCase();
  const zone = addr.indexOf('%');
  if (zone !== -1) addr = addr.slice(0, zone);

  // Sondaki gomulu IPv4 (::ffff:1.2.3.4) → iki hex gruba cevir
  const lastColon = addr.lastIndexOf(':');
  const tail = addr.slice(lastColon + 1);
  if (tail.includes('.')) {
    if (isIP(tail) !== 4) return null;
    const v4 = ipv4ToInt(tail);
    addr = `${addr.slice(0, lastColon + 1)}${(v4 >>> 16).toString(16)}:${(v4 & 0xffff).toString(16)}`;
  }

  const halves = addr.split('::');
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(':') : [];
  const rest = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const missing = 8 - head.length - rest.length;
  if (halves.length === 1 ? missing !== 0 : missing < 0) return null;

  const groups = [...head, ...Array<string>(halves.length === 2 ? missing : 0).fill('0'), ...rest];
  if (groups.length !== 8) return null;
  const parsed = groups.map((group) => parseInt(group, 16));
  return parsed.some((n) => Number.isNaN(n) || n < 0 || n > 0xffff) ? null : parsed;
}

/** Adres genel internete ait degilse (ozel, loopback, link-local, metadata...) true. */
export function isBlockedAddress(address: string): boolean {
  const version = isIP(address);
  if (version === 4) {
    return BLOCKED_V4.some(([base, prefix]) => inV4Range(address, base, prefix));
  }
  if (version !== 6) return true; // IP degil — guvenli sayma

  const groups = expandIpv6(address);
  if (!groups) return true;

  const [g0, g1, g2, g3, g4, g5, g6, g7] = groups;
  const embeddedV4 = `${g6 >>> 8}.${g6 & 0xff}.${g7 >>> 8}.${g7 & 0xff}`;

  // :: (belirsiz) ve ::1 (loopback)
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) {
    if (g6 === 0 && (g7 === 0 || g7 === 1)) return true;
    // IPv4-uyumlu (::a.b.c.d) — gomulu adrese gore karar ver
    return isBlockedAddress(embeddedV4);
  }
  // IPv4-mapped ::ffff:a.b.c.d
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0xffff) {
    return isBlockedAddress(embeddedV4);
  }
  // NAT64 64:ff9b::/96 — gomulu IPv4'e gider
  if (g0 === 0x64 && g1 === 0xff9b && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) {
    return isBlockedAddress(embeddedV4);
  }
  if ((g0 & 0xfe00) === 0xfc00) return true; // fc00::/7 unique-local
  if ((g0 & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
  if ((g0 & 0xff00) === 0xff00) return true; // ff00::/8 multicast
  if (g0 === 0x2001 && g1 === 0x0db8) return true; // dokumantasyon
  return false;
}

/** Senkron on kontrol: sema, kimlik bilgisi, IP-literal host. DNS cozumu yapmaz. */
export function parseWebhookUrl(rawUrl: string, policy: WebhookUrlPolicy): URL {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new UnsafeWebhookUrlError('invalid URL');
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new UnsafeWebhookUrlError(`unsupported protocol ${url.protocol}`);
  }
  if (url.protocol === 'http:' && !policy.allowHttp) {
    throw new UnsafeWebhookUrlError('https is required');
  }
  if (url.username || url.password) {
    throw new UnsafeWebhookUrlError('credentials in URL are not allowed');
  }

  const host = hostnameOf(url);
  if (!host) throw new UnsafeWebhookUrlError('missing host');

  if (!policy.allowPrivate) {
    const lowered = host.toLowerCase();
    if (lowered === 'localhost' || lowered.endsWith('.localhost')) {
      throw new UnsafeWebhookUrlError('localhost is not allowed');
    }
    if (isIP(host) !== 0 && isBlockedAddress(host)) {
      throw new UnsafeWebhookUrlError('address is not publicly routable');
    }
  }
  return url;
}

/** URL.hostname IPv6'yi koseli parantezle verir — parantezsiz hali. */
function hostnameOf(url: URL): string {
  return url.hostname.replace(/^\[|\]$/g, '');
}

/**
 * URL'yi dogrular ve baglanilacak IP'yi cozer. Hostname birden fazla adrese cozuluyorsa
 * HEPSI genel olmalidir (aksi halde round-robin ile ic adrese dusebilir).
 */
export async function resolveWebhookTarget(
  rawUrl: string,
  policy: WebhookUrlPolicy,
  resolver: Resolver = defaultResolver,
): Promise<ResolvedWebhookTarget> {
  const url = parseWebhookUrl(rawUrl, policy);
  const host = hostnameOf(url);

  const literal = isIP(host);
  if (literal !== 0) {
    return { url, address: host, family: literal === 6 ? 6 : 4 };
  }

  let records: Array<{ address: string; family: number }>;
  try {
    records = await resolver(host);
  } catch {
    throw new UnsafeWebhookUrlError('host could not be resolved');
  }
  if (!records.length) throw new UnsafeWebhookUrlError('host could not be resolved');

  if (!policy.allowPrivate && records.some((record) => isBlockedAddress(record.address))) {
    throw new UnsafeWebhookUrlError('host resolves to a non-public address');
  }

  const [first] = records;
  return { url, address: first.address, family: first.family === 6 ? 6 : 4 };
}
