import { createPool } from '../src/db.js';
import { buildListTasksQuery } from '../src/query-builders.js';

const pool = createPool(process.env.DATABASE_URL);

try {
  const filters = process.argv.includes('--high-priority')
    ? { completed: false, priority: 'high' }
    : { completed: false };
  const query = buildListTasksQuery(filters);
  const result = await pool.query(query);
  console.log('SQL-запрос:\n' + query.text);
  console.log('Параметры:', query.values);
  console.log('Результат запроса:');
  console.table(result.rows);
} finally {
  await pool.end();
}
