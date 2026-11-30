import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { openTaskStore } from '../src/store.js';

test('Задача сохраняется и читается после повторного открытия SQLite', t => {
  const directory = mkdtempSync(join(tmpdir(), 'tip-pr12-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const filename = join(directory, 'tasks.sqlite');
  const writer = openTaskStore(filename);
  let id;
  try {
    id = writer.save({ title: '  Подготовить отчёт  ', priority: 'high' });
    writer.save({ title: 'Проверить отчёт', completed: true });
  } finally {
    writer.close();
  }

  const reader = openTaskStore(filename);
  try {
    const tasks = reader.list({ completed: false, priority: 'high' });
    assert.equal(tasks.length, 1);
    const [task] = tasks;
    assert.equal(task.id, id);
    assert.equal(task.title, 'Подготовить отчёт');
    assert.equal(task.completed, false);
    assert.equal(task.priority, 'high');
    assert.match(task.created_at, /^\d{4}-\d{2}-\d{2} /);
    assert.equal(reader.list({ completed: true }).length, 1);
  } finally {
    reader.close();
  }
});
