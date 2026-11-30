import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { buildTasksQuery } from './query-builders.js';

const schema = readFileSync(new URL('../../practice-11/sql/01_schema.sql', import.meta.url), 'utf8');

export function openTaskStore(filename) {
  const db = new DatabaseSync(filename);
  try {
    db.exec(schema);
    return createTaskStore(db);
  } catch (error) {
    db.close();
    throw error;
  }
}

function createTaskStore(db) {
  return {
    save({ title, priority = 'medium', completed = false }) {
      const { lastInsertRowid } = db.prepare(
        'INSERT INTO tasks (title, priority, completed) VALUES (?, ?, ?)',
      ).run(title.trim(), priority, Number(completed));
      return Number(lastInsertRowid);
    },
    list(filters) {
      const { sql, params } = buildTasksQuery(filters);
      return db.prepare(sql).all(...params).map(row => ({
        ...row,
        completed: Boolean(row.completed),
      }));
    },
    close() {
      db.close();
    },
  };
}
