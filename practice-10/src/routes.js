import { Router } from 'express';
import { parseFilters } from '../../practice-09/src/validation.js';
import { selectTasks } from '../../practice-09/src/task-service.js';
import { taskId, requireTask } from './task-route.js';

export function createReadRouter(store) {
  const router = Router();

  router.get('/health', (_req, res) => res.json({ data: { status: 'ok' } }));
  router.get('/categories', (_req, res) => res.json({ data: store.listCategories() }));
  router.get('/tasks', (req, res) => {
    const { searchParams } = new URL(req.originalUrl, 'http://localhost');
    const filters = parseFilters(searchParams);
    const data = selectTasks(store.listTasks(), filters);
    res.json({ data, meta: { total: data.length, filters } });
  });
  router.get('/tasks/:id', (req, res) => {
    res.json({ data: requireTask(store.findTask(taskId(req))) });
  });

  return router;
}
