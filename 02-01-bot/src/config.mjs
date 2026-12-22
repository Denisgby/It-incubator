// ============================================
// КОНФИГУРАЦИЯ — единое место для секретов.
// Не входит ни в один из слоёв: используется всеми (adapters, presentation).
//
// Порядок разрешения: сначала переменные окружения (Render и любой
// хостинг), при их отсутствии — локальный token.mjs (он в .gitignore,
// поэтому на хостинге его нет, и срабатывает именно ветка с env).
// ============================================

// Динамический import в try/catch: если файла нет — просто останется
// пустой объект, секреты возьмутся из process.env.
let localSecrets = {};
try {
    localSecrets = await import("../token.mjs");
} catch {
    // token.mjs отсутствует — значит, мы на хостинге: секреты придут из окружения.
}

// Один объект-конфиг на файл (стиль проекта: один объект — один файл).
export const config = {
    botToken: process.env.BOT_TOKEN || localSecrets.BOT_TOKEN,
    weatherApiKey: process.env.WEATHER_API_KEY || localSecrets.WEATHER_API_KEY,
    webhookSecret: process.env.WEBHOOK_SECRET || localSecrets.WEBHOOK_SECRET,
};

// Диагностика при старте: НЕ печатаем сами секреты, только заданы они или нет —
// так по логам сервера видно, доехали ли переменные окружения до приложения.
console.log("Старт. BOT_TOKEN задан:", Boolean(config.botToken),
    "| WEATHER_API_KEY задан:", Boolean(config.weatherApiKey),
    "| WEBHOOK_SECRET задан:", Boolean(config.webhookSecret));
