// ============================================
// СЛОЙ ADAPTERS — клиент Telegram Bot API.
// Единственное место, которое знает адреса Bot API и формат
// его запросов. Остальные слои видят только объект
// telegramApiClient и его метод sendMessage.
// Импортирует ТОЛЬКО config (ни application, ни presentation).
// ============================================

import { config } from "../config.mjs";

// Базовый адрес API собирается один раз при старте программы.
// Токен зашит в URL — поэтому сам URL нельзя логировать целиком.
const API_URL = `https://api.telegram.org/bot${config.botToken}`;

// Объект-литерал: стиль проекта — без классов и фабрик, один объект на файл.
export const telegramApiClient = {
    // Отправка текстового сообщения в указанный чат.
    // chatId — числовой id чата, text — готовый текст ответа.
    // try/catch: ошибка сети не должна ронять наш сервер.
    async sendMessage(chatId, text) {
        // Лог исходящих сообщений: если бот «молчит», по этой строке
        // видно, ЧТО он пытался ответить (смотрим логи сервера).
        console.log(`→ Telegram [чат ${chatId}]: ${text}`);
        try {
            const response = await fetch(`${API_URL}/sendMessage`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                // Bot API ждёт поле chat_id (не chatId) — перевод из нашего
                // формата в его формат происходит именно здесь, а не в use case.
                body: JSON.stringify({ chat_id: chatId, text }),
            });
            return await response.json();
        } catch (error) {
            console.error("Telegram: не удалось отправить сообщение:", error.message);
            return null; // вместо падения — «пустой результат»
        }
    },
};
