// ============================================
// ТОЧКА ВХОДА — «сборочный корень» приложения
//
// Здесь всё СОЕДИНЯЕТСЯ: читаем токен, создаём адаптер Telegram,
// собираем HTTP-приложение, запускаем сервер. Слои между собой
// не связываются напрямую — связывает их этот файл.
//
// Запуск:  node index.mjs
// Остановка: Ctrl + C
// ============================================

import { serve } from '@hono/node-server';

// Наши слои — подключаем как обычные модули по относительным путям.
import { createTelegramClient } from './adapters/telegram.mjs';
import { createApp } from './presentation/app.mjs';

// --- Токен бота ---
// process.env — доступ к переменным окружения: настройкам, которые
// подаются программе снаружи (так принято хранить секреты).
// Дома переменная не задана — тогда токен берём из локального файла
// token.mjs (он в .gitignore, на хостинг не попадёт).
let token = process.env.BOT_TOKEN;

if (!token) {
    // await на верхнем уровне файла (top-level await) — разрешён
    // в .mjs-модулях: выполнение файла подождёт загрузки модуля.
    ({ token } = await import('../../token.mjs'));
}

// Собираем приложение по слоям, как конструктор:
// 1. адаптер — знает токен и умеет говорить с Telegram
const telegram = createTelegramClient(token);

// 2. приложение — получает адаптер и отдаёт готовый Hono-роутер
const app = createApp({ telegram });

// 3. порт: хостинги сообщают его через переменную окружения PORT.
// Если её нет (запуск дома) — Number(...) даст NaN и сработает || 3002.
const PORT = Number(process.env.PORT) || 3002;

// 4. запускаем HTTP-сервер
serve({ fetch: app.fetch, port: PORT }, (info) => {
    console.log(`Сервер с webhook запущен! http://localhost:${info.port}`);
    console.log('Открой http://localhost:' + info.port + '/ — там справка по маршрутам.');
});
