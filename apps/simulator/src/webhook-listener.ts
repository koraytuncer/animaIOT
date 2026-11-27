import * as http from 'http';
import { createHmac, timingSafeEqual } from 'crypto';
import { Logger } from './logger.js';

/** Kabul edilen en buyuk webhook govdesi. */
const MAX_BODY_BYTES = 1024 * 1024;

/** Imza karsilastirmasi sabit zamanli — erken cikisli `!==` zamanlama sizintisi verir. */
function signaturesMatch(expected: string, received: string): boolean {
  const a = Buffer.from(expected);
  const b = Buffer.from(received);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function startWebhookListener(port: number, secret: string): http.Server {
  const logger = new Logger('WebhookListener');

  const server = http.createServer((req, res) => {
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'text/plain' });
      res.end('Method Not Allowed');
      return;
    }

    const signatureHeader = req.headers['x-animaiot-signature'];
    const signature = Array.isArray(signatureHeader) ? signatureHeader[0] : signatureHeader;
    const eventHeader = req.headers['x-animaiot-event'];

    logger.log(`Istek geldi: POST ${req.url}`);
    logger.log(`x-animaiot-event: ${String(eventHeader)}`);

    const chunks: Buffer[] = [];
    let received = 0;
    let tooLarge = false;

    req.on('data', (chunk: Buffer) => {
      received += chunk.length;
      if (received > MAX_BODY_BYTES) {
        tooLarge = true;
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (tooLarge) {
        res.writeHead(413, { 'Content-Type': 'text/plain' });
        res.end('Payload too large');
        return;
      }

      const body = Buffer.concat(chunks).toString('utf8');
      logger.log(`Gelen Raw Body: ${body}`);

      if (!signature) {
        logger.warn(`Dogrulama basarisiz: x-animaiot-signature header bulunamadi`);
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Missing signature header');
        return;
      }

      // HMAC signature doğrula
      const computedSig = `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;

      if (!signaturesMatch(computedSig, signature)) {
        // Beklenen imza loga yazilmaz — imza, sir bilinmeden uretilemeyen degerdir
        logger.error(`Imza dogrulamasi basarisiz!`);
        res.writeHead(401, { 'Content-Type': 'text/plain' });
        res.end('Signature mismatch');
        return;
      }

      logger.log(`Imza basariyla DOGRULANDI! Event: ${String(eventHeader)}`);
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('OK');
    });
  });

  server.listen(port, () => {
    logger.log(`Webhook dinleyici sunucusu http://localhost:${port} adresinde calisiyor.`);
    // Sir asla loglanmaz
    logger.log(`HMAC dogrulamasi etkin (webhook secret yuklendi).`);
  });

  return server;
}
