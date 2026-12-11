# Учебный Telegram-бот (week1)

Бот на webhook (Node.js 26 + Hono). Отвечает на три команды, данные берёт из
двух бесплатных внешних API. Архитектура — три слоя:
**presentation → application → adapters** (объекты-литералы, без классов и DI).

## Команды бота

| Команда | Что делает |
|---|---|
| `/start` | приветствие и подсказка по командам |
| `/weather <город>` | текущая погода: температура, небо, ветер, влажность (WeatherAPI.com) |
| `/convert <сумма> <валюта>` | перевод суммы в доллары США по курсу ECB (Frankfurter) |
| `/currencies` ⭐ | список валют, доступных для `/convert` |

Кроме команд бот отвечает на слова «привет», «время», «дата», «день», «рандом»,
«помощь», а на всё остальное отвечает эхом. На любой некорректный ввод и сбой
внешнего API бот отвечает понятным сообщением — не падает и не молчит.

## Структура проекта

```
index.mjs                      — точка входа (запуск HTTP-сервера)
config.mjs                     — токены и порт: env → token.mjs
presentation/app.mjs           — HTTP-маршруты Hono, парсинг команд
application/
  start-use-case.mjs           — сценарий /start
  weather-use-case.mjs         — сценарий /weather
  convert-use-case.mjs         — сценарий /convert
  currencies-use-case.mjs      — сценарий /currencies (⭐)
  chat-use-case.mjs            — обычные фразы и эхо
adapters/
  telegram-adapter.mjs         — отправка сообщений (Bot API)
  weather-adapter.mjs          — WeatherAPI.com: текущая погода
  currency-adapter.mjs         — Frankfurter: курсы валют, список валют
docs/c4/                       — C4-диаграммы (контекст, контейнеры, компоненты)
```

Зависимости идут строго `presentation → application → adapters`:
application не импортирует presentation, adapters не импортируют
application и presentation (только общий `config.mjs`).

## Запуск локально

```bash
npm install
node index.mjs   # сервер поднимется на http://localhost:3002
```

Секреты (в git не попадают):

- `BOT_TOKEN` — токен бота. Локально: файл `token.mjs` в корне репозитория
  (в `.gitignore`); на хостинге: переменная окружения.
- `WEATHER_API_KEY` — бесплатный ключ с https://www.weatherapi.com.
  Локально: тот же `token.mjs` (экспорт `weatherApiKey`);
  на хостинге: переменная окружения.

Чтобы Telegram доставлял сообщения локально, нужен публичный HTTPS-адрес
(туннель, как на уроках) и настроенный webhook на `.../webhook`.

## Деплой

Сервис задеплоен на Render из ветки репозитория; деплой происходит
автоматически при пуше. На Render заданы переменные окружения:
`BOT_TOKEN`, `WEATHER_API_KEY`, `PORT`.

## C4-диаграммы

Файлы `docs/c4/*.puml` (PlantUML + C4-PlantUML). Посмотреть можно:

- онлайн: https://www.plantuml.com/plantuml/ (вставить текст файла);
- в VS Code: расширение «PlantUML».

## ⭐ Дополнительная команда

`/currencies` — показывает список валют, которые знает Frankfurter.
Проблема: по заданию `/convert` принимает код валюты, но новый пользователь
не знает, какие коды поддерживаются (например, BYN в Frankfurter нет).
Команда снимает эту неопределённость: пользователь один раз смотрит список
и дальше пользуется `/convert` без ошибок «не знаю такую валюту».
Идёт тем же путём, что остальные: adapter (`currency-adapter.mjs`),
use case (`currencies-use-case.mjs`), ветка в роутере и подсказка в `/start`,
обработка ошибок сервиса, отражена на C4-диаграммах.
