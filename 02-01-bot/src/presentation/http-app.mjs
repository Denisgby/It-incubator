// ============================================
// СЛОЙ PRESENTATION — HTTP-приложение (Hono).
// Собирает маршруты воедино:
//   GET  /                   — справка (и «пинг», что сервер жив)
//   POST /telegram/webhook   — приём обновлений от Telegram
// Логики команд здесь нет: роутер только разбирает запрос
// и вызывает нужный сценарий из application.
// ============================================

import { Hono } from "hono";
import { telegramWebhookRouter } from "./telegram-webhook-router.mjs";

export const httpApp = new Hono();

// Справка по маршрутам — заодно служит точкой проверки, что сервер поднялся.
httpApp.get("/", (c) => {
    return c.json({
        service: "02-01-bot (week 2)",
        layers: "presentation → application → adapters",
        routes: {
            "POST /telegram/webhook": "обновления от Telegram (секретный заголовок обязателен)",
        },
    });
});

// Health-check: внешние системы дёргают его, чтобы убедиться, что сервис жив.
// Обязан отвечать быстро и НЕ обращаться к внешним API и базам —
// иначе проверка упадёт вместе с ними. Секреты тут не нужны: маршрут публичный.
httpApp.get("/health", (c) => c.json({ status: "ok" }));

// Роутер вебхука подключаем под префикс /telegram: его внутренний
// маршрут "/webhook" снаружи становится "/telegram/webhook".
httpApp.route("/telegram", telegramWebhookRouter);

// Обработчик 404 регистрируется ПОСЛЕДНИМ — иначе перехватит все маршруты.
httpApp.all("*", (c) => c.json({ error: "Маршрут не найден", path: c.req.path }, 404));
