# Практическая работа № 14. Docker, healthcheck и CI

Степанов Владимир, ЭФБО-17-25.

Файл [`.dockerignore`](../.dockerignore) находится в корне репозитория, который указан как контекст сборки в [`compose.yaml`](./compose.yaml). В контекст попадают только файлы, необходимые для сборки приложения.

Из каталога `practice-14` при запущенном Docker:

```bash
docker compose up --build -d --wait
docker ps --filter label=com.docker.compose.project=tip-kr5
curl -fsS http://localhost:5505/api/health
docker compose logs --tail=10 app
```

Healthcheck возвращает состояние PostgreSQL, аптайм и память процесса. При недоступной базе возвращается HTTP 503. Логи HTTP-запросов содержат метод, путь, статус и длительность.

Чтобы остановить контейнеры, выполните `docker compose down`. Данные остаются в именованном томе. База и пароль по умолчанию предназначены для локальной демонстрации. Порт приложения можно переопределить через `KR5_API_PORT` и указать его в команде `curl`.

GitHub Actions запускает интеграционные тесты, собирает контейнеры и проверяет healthcheck.
