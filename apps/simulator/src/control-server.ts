import * as http from 'http';
import { FleetManager } from './fleet-manager.js';
import { provisionDevices } from './commands/provision.js';
import { loadDevices } from './state.js';
import { SCENARIOS, Scenario } from './scenarios.js';
import { Logger } from './logger.js';

const logger = new Logger('ControlServer');

interface JsonResponse {
  status: number;
  body: unknown;
}

function readJsonBody(req: http.IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch {
        reject(new Error('Geçersiz JSON gövdesi'));
      }
    });
    req.on('error', reject);
  });
}

async function route(
  req: http.IncomingMessage,
  fleet: FleetManager,
): Promise<JsonResponse> {
  const url = new URL(req.url || '/', 'http://localhost');
  const path = url.pathname;
  const method = req.method || 'GET';

  // GET /sim/status
  if (method === 'GET' && path === '/sim/status') {
    return { status: 200, body: { devices: fleet.status() } };
  }

  // GET /sim/devices
  if (method === 'GET' && path === '/sim/devices') {
    return { status: 200, body: { devices: loadDevices() } };
  }

  // POST /sim/provision
  if (method === 'POST' && path === '/sim/provision') {
    const body = await readJsonBody(req);
    // Admin panelinin mevcut oturum token'ini ilet (ayri admin login gerekmez)
    const authHeader = req.headers['authorization'];
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    const result = await provisionDevices(
      {
        prefix: body.prefix,
        batch: body.batch,
        count: body.count !== undefined ? Number(body.count) : undefined,
        hw: body.hw,
        partnerId: body.partnerId,
      },
      undefined,
      token,
    );
    fleet.syncNewDevices(result.created);
    return { status: 200, body: result };
  }

  // POST /sim/remove
  if (method === 'POST' && path === '/sim/remove') {
    const body = await readJsonBody(req);
    if (!Array.isArray(body.deviceCodes) || body.deviceCodes.length === 0) {
      return { status: 400, body: { error: 'deviceCodes zorunlu' } };
    }
    fleet.remove(body.deviceCodes);
    return { status: 200, body: { ok: true, devices: fleet.status() } };
  }

  // POST /sim/clear
  if (method === 'POST' && path === '/sim/clear') {
    fleet.clear();
    return { status: 200, body: { ok: true, devices: fleet.status() } };
  }

  // POST /sim/start
  if (method === 'POST' && path === '/sim/start') {
    const body = await readJsonBody(req);
    await fleet.start(body.deviceCodes);
    return { status: 200, body: { ok: true, devices: fleet.status() } };
  }

  // POST /sim/stop
  if (method === 'POST' && path === '/sim/stop') {
    const body = await readJsonBody(req);
    fleet.stop(body.deviceCodes);
    return { status: 200, body: { ok: true, devices: fleet.status() } };
  }

  // POST /sim/scenario
  if (method === 'POST' && path === '/sim/scenario') {
    const body = await readJsonBody(req);
    if (!SCENARIOS.includes(body.scenario as Scenario)) {
      return {
        status: 400,
        body: { error: `Geçersiz senaryo. Desteklenenler: ${SCENARIOS.join(', ')}` },
      };
    }
    const ok = fleet.setScenario(body.deviceCode, body.scenario);
    if (!ok) return { status: 404, body: { error: `Cihaz bulunamadı: ${body.deviceCode}` } };
    return { status: 200, body: { ok: true } };
  }

  return { status: 404, body: { error: 'Bilinmeyen uç nokta' } };
}

/** Origin localhost / 127.0.0.1 / [::1] mi (port serbest). */
function isLocalOrigin(origin: string): boolean {
  try {
    const { hostname } = new URL(origin);
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
  } catch {
    return false;
  }
}

/**
 * Simülatör kontrol HTTP sunucusu — admin paneli buraya istek atarak
 * cihaz üretir, filoyu baslatir/durdurur ve senaryo degistirir.
 * animaIOT API'sinden bagimsizdir.
 *
 * Varsayilan olarak yalnizca loopback'e bind edilir (dev araci). Konteynerde
 * calistirmak icin SIM_CONTROL_HOST verilir (Railway private network: '::');
 * bu durumda loopback korumasi kalktigi icin SIM_CONTROL_TOKEN zorunludur.
 */
export function startControlServer(port: number, fleet: FleetManager): http.Server {
  const token = process.env.SIM_CONTROL_TOKEN;
  const host = process.env.SIM_CONTROL_HOST || '127.0.0.1';
  const isLoopback = host === '127.0.0.1' || host === 'localhost' || host === '::1';

  if (!isLoopback && !token) {
    throw new Error(
      `SIM_CONTROL_HOST=${host} (loopback disi) ile calistirmak icin SIM_CONTROL_TOKEN zorunludur.`,
    );
  }

  const server = http.createServer(async (req, res) => {
    // CORS — yalnizca yerel gelistirme origin'leri (localhost / 127.0.0.1). Rastgele bir
    // web sitesi kullanicinin tarayicisi uzerinden kontrol sunucusuna istek atamasin.
    const origin = req.headers.origin;
    if (origin) {
      if (!isLocalOrigin(origin)) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Origin izinli degil' }));
        return;
      }
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Sim-Token, Authorization');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    // Opsiyonel token korumasi (ikincil kalkan; localhost zaten birincil)
    if (token && req.headers['x-sim-token'] !== token) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Geçersiz kontrol token' }));
      return;
    }

    try {
      const { status, body } = await route(req, fleet);
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
    } catch (err: any) {
      logger.error(`İstek hatası: ${err.message}`);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
  });

  server.listen(port, host, () => {
    logger.log(`Kontrol sunucusu dinlemede: ${host}:${port}`);
    if (token) logger.log('Token korumasi aktif (X-Sim-Token gerekli).');
  });

  return server;
}
