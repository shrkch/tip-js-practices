import assert from 'node:assert/strict';
import { createTransactionalStore } from '../src/store.js';
import { withTestDatabase } from '../src/test-database.js';

await withTestDatabase(async pool => {
  const store = createTransactionalStore(pool);
  const title = 'Проверка отката транзакции';
  const draft = { title, priority: 'high', categoryId: 1 };

  console.log('BEGIN → INSERT задачи → INSERT записи аудита с неверным source');
  await assert.rejects(() => store.createTask(draft, 'invalid'), error => {
    assert.equal(error.code, '23514');
    assert.equal(error.constraint, 'task_audit_source_check');
    console.log(`Ошибка PostgreSQL ${error.code} (${error.constraint}) → ROLLBACK`);
    return true;
  });

  const { rows: [row] } = await pool.query(
    'SELECT count(*)::integer AS total FROM public.tasks WHERE title = $1', [title],
  );
  assert.equal(row.total, 0);
  console.log(`После ROLLBACK найдено задач с этим названием: ${row.total}`);

  const task = await store.createTask(draft, 'demo');
  const result = await pool.query('SELECT source FROM public.task_audit WHERE task_id = $1', [task.id]);
  assert.equal(result.rows[0]?.source, 'demo');
  console.log(`COMMIT: задача №${task.id} и запись аудита сохранены`);
});
