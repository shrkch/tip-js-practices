import { Pool } from 'pg';

export function createPool(connectionString) {
  const pool = new Pool({
    ...(connectionString ? { connectionString } : {
      host: process.env.PGHOST ?? 'localhost',
      database: process.env.PGDATABASE ?? 'tip_kr4_demo',
    }),
    max: 5,
    connectionTimeoutMillis: 3000,
    idleTimeoutMillis: 10000,
    allowExitOnIdle: true,
  });
  pool.on('error', error => console.error('Ошибка простаивающего подключения PostgreSQL:', error.message));
  return pool;
}
