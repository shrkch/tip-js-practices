import { log } from './logger.js';

export async function healthCheck(store, res) {
  let ready = false;
  try {
    ready = await store.ping();
  } catch (error) {
    log('warn', 'database_unavailable', { code: error.code ?? 'UNKNOWN' });
  }

  res.writeHead(ready ? 200 : 503, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify({
    status: ready ? 'ok' : 'unavailable',
    database: ready ? 'connected' : 'unavailable',
    uptimeSeconds: process.uptime(),
    memory: { rssBytes: process.memoryUsage.rss() },
  }));
}
