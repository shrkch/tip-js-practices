import { createServer } from 'node:http';
import { createApp } from '../../practice-12/kr4/src/app.js';
import { createPool } from '../../practice-12/kr4/src/db.js';
import { createTransactionalStore } from '../../practice-13/src/store.js';
import { healthCheck } from './health.js';
import { log, logRequest } from './logger.js';

if (!process.env.DATABASE_URL && !process.env.PGDATABASE) {
  throw new Error('Для ПР14 задайте DATABASE_URL или PGDATABASE.');
}
const pool = createPool(process.env.DATABASE_URL);
const store = createTransactionalStore(pool);
const app = createApp({ store });
const host = process.env.API_HOST ?? '127.0.0.1';
const port = Number(process.env.API_PORT ?? 5505);
const server = createServer((req, res) => {
  const path = req.url.split('?', 1)[0];
  logRequest(req, res, path);
  if (req.method === 'GET' && path === '/api/health') {
    void healthCheck(store, res);
  } else {
    app(req, res);
  }
});

server.on('error', async error => {
  log('error', 'server_error', { code: error.code ?? 'UNKNOWN' });
  await pool.end();
  process.exitCode = 1;
});
server.listen(port, host, () => log('info', 'server_started', { host, port: server.address().port }));
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(async () => {
    await pool.end();
    log('info', 'server_stopped', { signal });
  }));
}
