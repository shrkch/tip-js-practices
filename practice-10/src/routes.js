import { Router } from 'express';
import { parseFilters } from '../../practice-09/src/validation.js';
import { taskId, requireTask } from './task-route.js';

export function createReadRouter(store) {
  const router = Router();

  router.get('/health', async (_req, res) => {
    if (!(await store.ping())) throw new Error('Некорректный ответ PostgreSQL.');
    res.json({ data: { status: 'ok' } });
  });
  router.get('/categories', async (_req, res) => res.json({ data: await store.listCategories() }));
  router.get('/tasks', async (req, res) => {
    const { searchParams } = new URL(req.originalUrl, 'http://localhost');
    const filters = parseFilters(searchParams);
    const data = await store.listTasks(filters);
    res.json({ data, meta: { total: data.length, filters } });
  });
  router.get('/tasks/:id', async (req, res) => {
    res.json({ data: requireTask(await store.getTask(taskId(req))) });
  });

  return router;
}
