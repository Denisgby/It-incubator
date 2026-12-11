// ============================================
// СЛОЙ ADAPTERS — клиент Telegram Bot API.
// Знает адреса API и формат запросов. Другие слои видят только
// объект telegramAdapter и его метод sendMessage.
// Импортирует ТОЛЬКО config (не application и не presentation).
// ============================================

import { config } from '../config.mjs';

// Базовый адрес API собирается один раз при старте программы.
const API_URL = `https://api.telegram.org/bot${config.botToken}`;

// Объект-литерал: стиль проекта — без классов и фабрик, один объект на файл.
export const telegramAdapter = {
    // Отправка текстового сообщения в указанный чат.
    // try/catch: ошибка сети не должна ронять наш сервер.
    async sendMessage(chatId, text) {
        // Лог исходящих сообщений: если бот «молчит», по этой строке
        // видно, ЧТО он пытался ответить (смотрим логи сервера).
        console.log(`→ Telegram [чат ${chatId}]: ${text}`);
        try {
            const response = await fetch(`${API_URL}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: chatId, text }),
            });
            return await response.json();
        } catch (error) {
            console.error('Telegram: не удалось отправить сообщение:', error.message);
            return null; // вместо падения — «пустой результат»
        }
    },
};
