export function buildTasksQuery({ completed, priority } = {}) {
  const conditions = [];
  const params = [];
  if (completed !== undefined) {
    if (typeof completed !== 'boolean') throw new TypeError('completed должен быть логическим.');
    conditions.push('completed = ?');
    params.push(Number(completed));
  }
  if (priority !== undefined) {
    if (!['low', 'medium', 'high'].includes(priority)) {
      throw new RangeError('Недопустимый приоритет.');
    }
    conditions.push('priority = ?');
    params.push(priority);
  }

  const where = conditions.length ? `\nWHERE ${conditions.join(' AND ')}` : '';
  const sql = 'SELECT id, title, completed, priority, created_at\nFROM tasks'
    + where + '\nORDER BY created_at ASC, id ASC;';
  return { sql, params };
}
