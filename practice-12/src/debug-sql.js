import { buildTasksQuery } from './query-builders.js';

const filters = { completed: false };
const { sql, params } = buildTasksQuery(filters);
console.log('Фильтры:', filters);
console.log(sql);
console.log('Параметры:', params);
