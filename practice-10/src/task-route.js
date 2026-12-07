import { HttpError } from '../../practice-09/src/errors.js';
import { parsePositiveId } from '../../practice-09/src/validation.js';

export function taskId(req) {
  const id = parsePositiveId(req.params.id);
  if (id === null) throw new HttpError(400, 'INVALID_ID', 'Некорректный ID задачи.');
  return id;
}

export function requireTask(task) {
  if (!task) throw new HttpError(404, 'TASK_NOT_FOUND', 'Задача не найдена.');
  return task;
}
