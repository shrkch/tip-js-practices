INSERT INTO public.categories (id, name) VALUES
  (1, 'Учёба'),
  (2, 'Проект'),
  (3, 'Проверка')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.tasks (id, title, completed, priority, category_id) VALUES
  (1, 'Изучить функции', true, 'medium', 1),
  (4, 'Подготовить модель задач', false, 'high', 2),
  (7, 'Проверить методы массивов', false, 'low', 1),
  (34, 'Провести рефакторинг клиента', false, 'high', 2)
ON CONFLICT (id) DO NOTHING;
