import * as http from 'http';
import { createHmac } from 'crypto';
import { Logger } from './logger.js';

export function startWebhookListener(port: number, secret: string): http.Server {
  const logger = new Logger('WebhookListener');

  const server = http.createServer((req, res) => {
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'text/plain' });
      res.end('Method Not Allowed');
      return;
    }

    const signatureHeader = req.headers['x-heyeio-signature'] as string;
    const eventHeader = req.headers['x-heyeio-event'] as string;

    logger.log(`Istek geldi: POST ${req.url}`);
    logger.log(`x-heyeio-event: ${eventHeader}`);
    logger.log(`x-heyeio-signature: ${signatureHeader}`);

    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', () => {
      logger.log(`Gelen Raw Body: ${body}`);

      if (!signatureHeader) {
        logger.warn(`Dogrulama basarisiz: x-heyeio-signature header bulunamadi`);
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Missing signature header');
        return;
      }

      // HMAC signature doğrula
      const hmac = createHmac('sha256', secret);
      hmac.update(body);
      const computedSig = `sha256=${hmac.digest('hex')}`;

      if (computedSig !== signatureHeader) {
        logger.error(`Imza dogrulamasi basarisiz!`);
        logger.error(`Beklenen: ${computedSig}`);
        logger.error(`Gelen: ${signatureHeader}`);
        res.writeHead(401, { 'Content-Type': 'text/plain' });
        res.end('Signature mismatch');
        return;
      }

      logger.log(`Imza basariyla DOGRULANDI! Event: ${eventHeader}`);
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('OK');
    });
  });

  server.listen(port, () => {
    logger.log(`Webhook dinleyici sunucusu http://localhost:${port} adresinde calisiyor.`);
    logger.log(`Dogrulama icin kullanilan Webhook Secret: ${secret}`);
  });

  return server;
}
