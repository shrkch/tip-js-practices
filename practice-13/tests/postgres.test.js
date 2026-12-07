import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from '../../practice-12/kr4/src/app.js';
import { startServer } from '../../practice-12/kr4/checks/support/http.js';
import { createTransactionalStore } from '../src/store.js';
import { withTestDatabase } from '../src/test-database.js';

test('POST /api/tasks сохраняет задачу и аудит в PostgreSQL', async () => {
  await withTestDatabase(async pool => {
    const store = createTransactionalStore(pool);
    const server = await startServer(createApp({ store }));
    try {
      const response = await fetch(`${server.origin}/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Проверка HTTP → PostgreSQL', priority: 'high', categoryId: 1 }),
      });
      assert.equal(response.status, 201);
      const { data: task } = await response.json();

      const { rows } = await pool.query(
        `SELECT t.title, t.completed, a.source
         FROM public.tasks AS t JOIN public.task_audit AS a ON a.task_id = t.id
         WHERE t.id = $1`,
        [task.id],
      );
      assert.deepEqual(rows, [{ title: 'Проверка HTTP → PostgreSQL', completed: false, source: 'api' }]);
    } finally {
      await server.close();
    }
  });
});

test('Ошибка записи аудита отменяет INSERT задачи', async () => {
  await withTestDatabase(async pool => {
    const store = createTransactionalStore(pool);
    const draft = { title: 'Задача для отката', priority: 'medium', categoryId: 1 };
    await assert.rejects(() => store.createTask(draft, 'invalid'), {
      code: '23514',
      constraint: 'task_audit_source_check',
    });

    const { rows } = await pool.query('SELECT id FROM public.tasks WHERE title = $1', [draft.title]);
    assert.deepEqual(rows, []);
  });
});
