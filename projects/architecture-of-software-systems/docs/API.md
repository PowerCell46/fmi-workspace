### Endpoints:

---
Получават информация за текущото състояние на пешеходните маршрути
GET /api/v1/current-walking-routes-state {lat, lon, radius=defaultValue} URL params

Получават предупреждения при опасни условия
GET /api/v1/hazards-notifications {lat, lon, radius=defaultValue} URL params

Виждат алтернативни маршрути с по-безопасни условия
GET /api/v1/alternative-routes {lat, lon, destLat, destLon} URL params

---
Incidents:

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/incidents | Връщат се всички инциденти (приоритизирани проблеми) |
| GET | /api/incidents?status=OPEN | Връща отворорените инциденти |
| GET  | /api/incidents?priority=CRITICAL | Връща инциденти с най-висок статус/приоритет |
| GET | /api/incidents/{id} | Взимане на определен инцидент по id |

---
Public API:

| Ресурс | Примерен endpoint | Достъп |
|---|---|---|
| Активни инциденти | `GET /api/v1/incidents` | Публичен |
| Пътни условия | `GET /api/v1/road-conditions` | Публичен |
| Агрегирани сензорни данни | `GET /api/v1/sensor-statistics` | Публичен |
| Оценка на маршрут | `GET /api/v1/routes/assessment` | Потенциално ограничен |
| Сурови сензорни данни | `GET /api/v1/sensor-readings` | Потенциално ограничен |