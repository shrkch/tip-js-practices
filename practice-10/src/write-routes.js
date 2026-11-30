import express, { Router } from 'express';
import { HttpError } from '../../practice-09/src/errors.js';
import { assertValidDraft } from '../../practice-09/src/validation.js';
import { taskId, requireTask } from './task-route.js';

export function createWriteRouter(store) {
  const router = Router();
  const parseJson = express.json({ limit: '16kb' });

  router.post('/tasks', parseJson, (req, res) => {
    const draft = assertValidDraft(req.body, store.listCategories());
    const task = store.createTask(draft);
    res.status(201).location(`/api/tasks/${task.id}`).json({ data: task });
  });

  router.patch('/tasks/:id', parseJson, (req, res) => {
    const id = taskId(req);
    const completed = req.body?.completed;
    if (typeof completed !== 'boolean') {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Поле completed должно быть логическим.');
    }
    const task = requireTask(store.updateTask(id, { completed }));
    res.status(200).json({ data: task });
  });

  router.delete('/tasks/:id', (req, res) => {
    requireTask(store.deleteTask(taskId(req)));
    res.status(204).end();
  });

  return router;
}
