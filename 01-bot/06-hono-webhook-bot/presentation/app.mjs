// ============================================
// СЛОЙ PRESENTATION — HTTP-часть бота (маршруты Hono).
//
// Работа этого слоя — ПЕРЕВОДИТЬ: HTTP-запрос → вызов нужного
// сценария (application) → HTTP-ответ. Формулировки ответов и работа
// с внешними API здесь не живут.
//
// Правило зависимостей соблюдено: presentation импортирует ТОЛЬКО
// application (application, в свою очередь, импортирует adapters).
// ============================================

import { Hono } from 'hono';

// Сценарии из слоя application — по одному на каждую команду.
import { startUseCase } from '../application/start-use-case.mjs';
import { weatherUseCase } from '../application/weather-use-case.mjs';
import { convertUseCase } from '../application/convert-use-case.mjs';
import { currenciesUseCase } from '../application/currencies-use-case.mjs';
import { chatUseCase } from '../application/chat-use-case.mjs';

// Hono-приложение — и есть наш объект presentation-слоя.
export const app = new Hono();

// --- Справка по HTTP-маршрутам (учебные) ---
app.get('/', (c) => {
    const help = {
        message: 'Учебный Telegram-бот (week1). Слои: presentation → application → adapters.',
        telegram_commands: [
            '/start — приветствие и подсказка',
            '/weather <город> — погода из WeatherAPI.com',
            '/convert <сумма> <валюта> — перевод в USD по курсу Frankfurter',
            '/currencies — список валют для /convert',
        ],
        http_routes: {
            '/time': 'текущее время',
            '/date': 'текущая дата',
            '/day': 'день недели',
            '/random': 'случайное число от 1 до 100',
        },
    };
    return c.json(help);
});

// --- Учебные маршруты (из прошлых уроков, не требования задания) ---
app.get('/time', (c) => {
    const now = new Date();
    return c.json({ time: now.toLocaleTimeString('ru-RU') });
});

app.get('/date', (c) => {
    const now = new Date();
    return c.json({ date: now.toLocaleDateString('ru-RU') });
});

app.get('/day', (c) => {
    const now = new Date();
    const day = now.toLocaleDateString('ru-RU', { weekday: 'long' });
    return c.json({ day });
});

app.get('/random', (c) => {
    const number = Math.floor(Math.random() * 100) + 1;
    return c.json({ random: number });
});

// --- Приём обновлений от Telegram: POST /webhook ---
// Здесь только ПАРСИНГ: понять, какая это команда, и кому отвечать.
// Что отвечать — решает application, как отправить — adapters.
app.post('/webhook', async (c) => {
    const update = await c.req.json();

    console.log('Пришло обновление от Telegram:');
    console.log(JSON.stringify(update, null, 2));

    // В обновлении может не быть сообщения или текста
    // (служебные события, стикеры без подписи и т.п.) — просто подтверждаем приём.
    const message = update.message;
    if (!message || !message.text) {
        return c.json({ ok: true });
    }

    const chatId = message.chat.id;
    const text = message.text.trim();

    // Разбираем команду: startsWith ловит команду в начале сообщения.
    if (text.startsWith('/start')) {
        await startUseCase.execute(chatId);
    } else if (text.startsWith('/weather')) {
        // slice вырезает часть строки: отбрасываем само слово '/weather',
        // остаток — аргумент (город). trim уберёт лишний пробел.
        const city = text.slice('/weather'.length).trim();
        await weatherUseCase.execute(chatId, city);
    } else if (text.startsWith('/convert')) {
        // split(/\s+/) режет строку по пробелам (одному или нескольким)
        // и возвращает массив слов: '/convert 100 EUR' → ['100', 'EUR'].
        const args = text.slice('/convert'.length).trim().split(/\s+/);
        await convertUseCase.execute(chatId, args[0], args[1]);
    } else if (text.startsWith('/currencies')) {
        await currenciesUseCase.execute(chatId);
    } else {
        // Не команда — обычная фраза.
        await chatUseCase.execute(chatId, text);
    }

    // Telegram ждёт быстрый 200 OK — «обновление принято, не повторяй».
    return c.json({ ok: true });
});

// --- Ошибка 404 (регистрируется ПОСЛЕДНЕЙ!) ---
app.all('*', (c) => {
    return c.json({ error: 'Маршрут не найден', path: c.req.path }, 404);
});
