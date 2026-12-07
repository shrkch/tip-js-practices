import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createPool } from '../../practice-12/kr4/src/db.js';

export async function withTestDatabase(run) {
  const name = `kr5_test_${randomUUID().replaceAll('-', '')}`;
  const base = new URL(process.env.KR5_TEST_ADMIN_URL ?? 'postgres://127.0.0.1:5432/postgres');
  const admin = createPool(base.href);
  let created = false;
  try {
    await admin.query(`CREATE DATABASE ${name}`);
    created = true;
    base.pathname = `/${name}`;
    const databaseUrl = base.href;
    const pool = createPool(databaseUrl);
    try {
      for (const filename of [
        '../../practice-11/sql/01_schema.sql',
        '../../practice-11/sql/02_seed.sql',
        '../sql/01_task_audit.sql',
      ]) {
        await pool.query(await readFile(new URL(filename, import.meta.url), 'utf8'));
      }
      return await run(pool, databaseUrl);
    } finally {
      await pool.end();
    }
  } finally {
    try {
      if (created) await admin.query(`DROP DATABASE ${name}`);
    } finally {
      await admin.end();
    }
  }
}
