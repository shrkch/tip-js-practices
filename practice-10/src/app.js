import express from 'express';
import { categories, tasks } from '../../practice-09/src/data.js';
import { HttpError } from '../../practice-09/src/errors.js';
import { createReadRouter } from './routes.js';
import { createWriteRouter } from './write-routes.js';

export function createApp() {
  const records = new Map(tasks.map(task => [task.id, { ...task }]));
  let nextId = Math.max(0, ...records.keys()) + 1;
  const store = {
    listTasks: () => [...records.values()],
    listCategories: () => categories,
    findTask: id => records.get(id),
    createTask(draft) {
      const task = { id: nextId++, ...draft, completed: false };
      records.set(task.id, task);
      return task;
    },
    updateTask(id, changes) {
      const previous = records.get(id);
      if (!previous) return null;
      const task = { ...previous, ...changes };
      records.set(id, task);
      return task;
    },
    deleteTask: id => records.delete(id),
  };

  const app = express();
  app.disable('x-powered-by');
  app.use('/api', createReadRouter(store), createWriteRouter(store));
  app.use((_req, _res, next) => next(new HttpError(404, 'ROUTE_NOT_FOUND', 'Маршрут не найден.')));
  app.use((error, _req, res, _next) => {
    if (error instanceof HttpError) {
      return res.status(error.status).json({ error: { code: error.code, message: error.message } });
    }
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Некорректный JSON.' } });
    }
    if (error.type === 'entity.too.large') {
      return res.status(413).json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'Тело запроса слишком велико.' } });
    }
    if (error instanceof URIError) {
      return res.status(400).json({ error: { code: 'INVALID_ID', message: 'Некорректный ID задачи.' } });
    }
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Внутренняя ошибка сервера.' } });
  });
  return app;
}
