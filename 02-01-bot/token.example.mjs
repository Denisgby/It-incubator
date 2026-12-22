// ============================================
// ПРИМЕР файла секретов. Скопируй его в token.mjs
// (команда: cp token.example.mjs token.mjs) и вставь свои значения.
// token.mjs в .gitignore — в репозиторий не попадёт.
//
// На хостинге (Render) файл не нужен: задай эти же имена
// (BOT_TOKEN, WEATHER_API_KEY, WEBHOOK_SECRET) в переменных
// окружения сервиса — config.mjs прочитает их первыми.
// ============================================

// Токен бота от @BotFather (Telegram).
export const BOT_TOKEN = "вставь_сюда_токен_от_BotFather";

// Ключ WeatherAPI.com — бесплатный, выдаётся при регистрации:
// https://www.weatherapi.com → Sign Up → панель Dashboard.
export const WEATHER_API_KEY = "вставь_сюда_ключ_weatherapi";

// Секрет вебхука — придумай любую длинную случайную строку.
// Она должна совпадать с secret_token, который передаётся
// в setWebhook: Telegram будет слать её в заголовке
// X-Telegram-Bot-Api-Secret-Token, а роутер сверит с этим значением.
export const WEBHOOK_SECRET = "придумай_длинную_случайную_строку";
