// ============================================
// СЛОЙ PRESENTATION (представление) — всё про HTTP
//
// Маршруты, чтение параметров запроса, коды ответов, JSON.
// Здесь НЕТ логики ответов бота (она в application/bot-brain.mjs)
// и НЕТ деталей Telegram API (они в adapters/telegram.mjs).
// Слой только ПЕРЕВОДИТ: HTTP-запрос → вызов нужной функции → HTTP-ответ.
// ============================================

import { Hono } from 'hono';

// «Мозг» бота — из соседнего слоя application.
// ../ — «на одну папку вверх» от этого файла (presentation/ → корень проекта).
import { getBotReply } from '../application/bot-brain.mjs';

// Фабрика HTTP-приложения. Зависимость (telegram-клиент) передаём
// АРГУМЕНТОМ — presentation не создаёт адаптер сам и не знает про токен.
// Такое связывание называется внедрением зависимостей (dependency injection).
export function createApp({ telegram }) {
    const app = new Hono();

    // --- Справка (help) ---
    app.get('/', (c) => {
        const help = {
            message: 'Это учебный сервер на Hono (трёхслойная архитектура) с webhook для Telegram.',
            layers: {
                'presentation/app.mjs': 'HTTP-маршруты (этот файл)',
                'application/bot-brain.mjs': 'логика ответов бота',
                'adapters/telegram.mjs': 'клиент Telegram Bot API',
            },
            routes: {
                '/time': 'текущее время',
                '/date': 'текущая дата',
                '/day': 'день недели',
                '/hello?name=Денис': 'приветствие (имя можно не указывать)',
                '/random': 'случайное число от 1 до 100',
                'POST /webhook': 'сюда Telegram шлёт новые сообщения',
                '/webhook-info': 'узнать у Telegram, какой webhook настроен',
                '/set-webhook?url=...&key=...': 'настроить webhook (нужен ключ)',
            },
            note: 'Любой другой путь вернёт ошибку 404.',
        };
        return c.json(help);
    });

    // --- Простые учебные маршруты ---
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

    app.get('/hello', (c) => {
        const name = c.req.query('name') || 'мир';
        return c.text(`Привет, ${name}!`);
    });

    app.get('/random', (c) => {
        const number = Math.floor(Math.random() * 100) + 1;
        return c.json({ random: number });
    });

    // --- Приём обновлений от Telegram ---
    // Обработчик стал КОРОТКИМ: разобрать запрос → спросить мозг →
    // попросить адаптер отправить. Вся «грязь» спрятана в слоях ниже.
    app.post('/webhook', async (c) => {
        const update = await c.req.json();

        console.log('Пришло обновление от Telegram:');
        console.log(JSON.stringify(update, null, 2));

        const message = update.message;
        if (message && message.text) {
            const chatId = message.chat.id;

            // ЛОГИКА — из слоя application:
            const replyText = getBotReply(message.text);
            console.log(`Ответ бота: ${replyText}`);

            // ОТПРАВКА — через слой adapters:
            await telegram.sendMessage(chatId, replyText);
        }

        // Telegram ждёт быстрый 200 OK — «обновление принято».
        return c.json({ ok: true });
    });

    // --- Справка о webhook (через адаптер) ---
    app.get('/webhook-info', async (c) => {
        const result = await telegram.getWebhookInfo();
        return c.json(result);
    });

    // --- Настройка webhook (через адаптер, с защитой ключом) ---
    // Безопасность: маршрут публичный, поэтому операция требует
    // секретный ключ ?key=..., сверяемый с переменной окружения ADMIN_KEY.
    app.get('/set-webhook', async (c) => {
        const url = c.req.query('url');

        if (!url) {
            return c.json({
                error: 'Укажи параметр url',
                example: '/set-webhook?url=https://твой-адрес/webhook',
            }, 400);
        }

        // 401 — «не авторизован». Если ADMIN_KEY не задан (учебный
        // запуск дома) — проверка не мешает.
        if (process.env.ADMIN_KEY && c.req.query('key') !== process.env.ADMIN_KEY) {
            return c.json({ error: 'Неверный или отсутствующий ключ ?key=' }, 401);
        }

        const result = await telegram.setWebhook(url);
        return c.json(result);
    });

    // --- Ошибка 404 (регистрируется ПОСЛЕДНЕЙ!) ---
    app.all('*', (c) => {
        return c.json({
            error: 'Маршрут не найден',
            path: c.req.path,
            hint: 'Открой / — там список доступных маршрутов',
        }, 404);
    });

    return app;
}
