import { createPostgresStore } from '../../practice-12/kr4/src/store.js';

export function createTransactionalStore(pool) {
  return {
    ...createPostgresStore(pool),
    async createTask({ title, priority, categoryId }, source = 'api') {
      const client = await pool.connect();
      let connectionError;
      try {
        await client.query('BEGIN');
        const { rows: [task] } = await client.query(
          `INSERT INTO public.tasks (title, priority, category_id)
           VALUES ($1, $2, $3)
           RETURNING id, title, completed, priority, category_id AS "categoryId"`,
          [title, priority, categoryId],
        );
        await client.query(
          'INSERT INTO public.task_audit (task_id, source) VALUES ($1, $2)',
          [task.id, source],
        );
        await client.query('COMMIT');
        return task;
      } catch (error) {
        try {
          await client.query('ROLLBACK');
        } catch (rollbackError) {
          connectionError = rollbackError;
          throw new AggregateError([error, rollbackError], 'Ошибка транзакции и её отката.');
        }
        throw error;
      } finally {
        client.release(connectionError);
      }
    },
  };
}
