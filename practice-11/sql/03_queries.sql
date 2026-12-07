SELECT id, title, completed, priority, category_id
FROM public.tasks
WHERE completed = false AND priority = 'high'
ORDER BY created_at, id;
