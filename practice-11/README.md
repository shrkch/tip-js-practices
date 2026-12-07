# Практическая работа № 11. Схема и запросы PostgreSQL

Степанов Владимир, ЭФБО-17-25.

Запустите локальный PostgreSQL. Из корня репозитория один раз создайте учебную базу:

```bash
createdb -h localhost tip_kr4_demo
```

Создайте таблицы и загрузите четыре учебные задачи. При повторном запуске существующие записи сохраняются.

```bash
psql -h localhost -d tip_kr4_demo -1 -v ON_ERROR_STOP=1 \
  -f practice-11/sql/01_schema.sql -f practice-11/sql/02_seed.sql
```

Команда для задания 2 выводит невыполненные задачи высокого приоритета по дате создания и ID. На исходных данных это задачи с ID 4 и 34.

```bash
psql -h localhost -d tip_kr4_demo -v ON_ERROR_STOP=1 -f practice-11/sql/03_queries.sql
```
