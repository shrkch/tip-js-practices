import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createPool } from '../../practice-12/kr4/src/db.js';
import { createPostgresStore } from '../../practice-12/kr4/src/store.js';
import { createApp } from '../src/app.js';

test('Маршруты чтения и записи обрабатывают запросы по HTTP', async t => {
  const connectionString = process.env.DATABASE_URL;
  assert.match(new URL(connectionString).pathname, /^\/kr4_test_[a-f0-9]{32}$/);
  const pool = createPool(connectionString);
  const server = createApp(createPostgresStore(pool)).listen(0, '127.0.0.1');
  t.after(() => pool.end());
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  }));

  const base = `http://127.0.0.1:${server.address().port}/api/tasks`;
  const send = (url, method, body) => fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const read = await fetch(`${base}/4`);
  assert.equal(read.status, 200);
  assert.equal((await read.json()).data.completed, false);

  const invalid = await send(`${base}/4`, 'PATCH', { completed: 'true' });
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json()).error.code, 'VALIDATION_ERROR');

  const patched = await send(`${base}/4`, 'PATCH', { completed: true });
  assert.equal(patched.status, 200);
  assert.equal((await patched.json()).data.completed, true);
  assert.equal((await (await fetch(`${base}/4`)).json()).data.completed, true);
  assert.equal((await createPostgresStore(pool).getTask(4)).completed, true);

  const created = await send(base, 'POST', { title: 'Проверка API', priority: 'high', categoryId: 1 });
  assert.equal(created.status, 201);
  const { data } = await created.json();
  assert.equal(data.completed, false);

  const deleted = await fetch(`${base}/${data.id}`, { method: 'DELETE' });
  assert.equal(deleted.status, 204);
  const missing = await fetch(`${base}/${data.id}`);
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).error.code, 'TASK_NOT_FOUND');
});
