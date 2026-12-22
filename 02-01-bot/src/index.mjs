// ============================================
// ТОЧКА ВХОДА — запускает HTTP-сервер бота.
// Вся «сборка» объектов уже произошла внутри слоёв (каждый файл
// создаёт свой объект), поэтому здесь минимум: берём порт
// и отдаём httpApp серверу.
//
// Запуск:    npm start
// Остановка: Ctrl + C
// ============================================

import { serve } from "@hono/node-server";
import { httpApp } from "./presentation/http-app.mjs";

// Порт: на хостинге платформа задаёт process.env.PORT,
// локально слушаем 3000.
const port = Number(process.env.PORT) || 3000;

serve({ fetch: httpApp.fetch, port }, (info) => {
    console.log(`Бот запущен! http://localhost:${info.port}`);
    console.log("Webhook для Telegram: POST /telegram/webhook");
});
