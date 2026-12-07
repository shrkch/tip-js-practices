# Практическая работа № 12. Хранилище задач PostgreSQL

Степанов Владимир, ЭФБО-17-25.

Модуль [store.js](./kr4/src/store.js) выполняет запросы PostgreSQL. [query-builders.js](./kr4/src/query-builders.js) формирует SQL по переданным фильтрам и возвращает значения параметров отдельно.

Запустите локальный PostgreSQL и подготовьте базу `tip_kr4_demo` по [инструкции ПР11](../practice-11/README.md). Для запуска из корня проекта установите зависимости:

```bash
npm --prefix practice-12/kr4 ci
```

- **Задание 3.** `npm --prefix practice-12 run demo:postgres` выполняет запрос по фильтру `completed: false` и выводит SQL, параметры и таблицу через `console.table`.
- **Задание 4.** `npm --prefix practice-12 run test:postgres` отдельно запускает 26 проверок. Команда `npm --prefix practice-12 test` выполняет те же проверки.

Для CRUD-теста используется временная база. Роли PostgreSQL нужна возможность создавать базы. Код демонстрации и тестов адаптирован из предоставленного архива `TIP.zip`.
