import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';

const database = `kr4_test_${randomUUID().replaceAll('-', '')}`;
const practice10 = process.argv.includes('--practice10');
const host = '127.0.0.1';
const port = 5432;
const admin = new Pool({ host, port, database: 'postgres', connectionTimeoutMillis: 3000 });
const connection = new URL(`postgres://${host}:${port}/${database}`);
connection.username = process.env.PGUSER ?? process.env.USER ?? '';
let created = false;

try {
  await admin.query(`CREATE DATABASE ${database}`);
  created = true;
  const pool = new Pool({ connectionString: connection.href, connectionTimeoutMillis: 3000 });
  try {
    await pool.query(await readFile(new URL('../../../practice-11/sql/01_schema.sql', import.meta.url), 'utf8'));
    if (practice10) {
      await pool.query(await readFile(new URL('../../../practice-11/sql/02_seed.sql', import.meta.url), 'utf8'));
    }
  } finally {
    await pool.end();
  }

  let checks = [
    'checks/api.test.js', 'checks/database.test.js', 'checks/query-builders.test.js', 'checks/store.test.js',
  ];
  if (practice10) {
    checks = [fileURLToPath(new URL('../../../practice-10/checks/api.test.js', import.meta.url))];
  } else if (process.argv.includes('--database')) {
    checks = ['checks/database.test.js'];
  }
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=spec', ...checks], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    env: { ...process.env, DATABASE_URL: connection.href },
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  try {
    if (created) await admin.query(`DROP DATABASE ${database}`);
  } finally {
    await admin.end();
  }
}
