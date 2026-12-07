import { createPool } from '../../practice-12/kr4/src/db.js';
import { createPostgresStore } from '../../practice-12/kr4/src/store.js';
import { createApp } from './app.js';

const port = Number(process.env.API_PORT ?? 5510);
const pool = createPool(process.env.DATABASE_URL);
const store = createPostgresStore(pool);

try {
  await store.ping();
  const server = createApp(store).listen(port, '127.0.0.1', () => {
    console.log(`API ПР10: http://127.0.0.1:${port}/api (PostgreSQL)`);
  });

  server.on('error', async error => {
    console.error(error.message);
    await pool.end();
    process.exitCode = 1;
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(() => pool.end()));
  }
} catch (error) {
  console.error(`API не запущен: ${error.message}`);
  await pool.end();
  process.exitCode = 1;
}
