// ============================================
// СЛОЙ APPLICATION — сценарий для обычных фраз (без команды).
//
// Сюда попадает всё, что не похоже на команду: простые слова из
// прошлого урока и эхо. Выбор ответа — чистая логика (buildReply),
// отправка — через telegram-adapter.
// ============================================

import { telegramAdapter } from '../adapters/telegram-adapter.mjs';

export const chatUseCase = {
    async execute(chatId, text) {
        // this — способ объекта обратиться к СВОЕМУ методу.
        const reply = this.buildReply(text);
        await telegramAdapter.sendMessage(chatId, reply);
    },

    // Выбор ответа на фразу: строка на входе — строка на выходе.
    // toLowerCase (нижний регистр) + trim (убрать краевые пробелы):
    // «Привет», «привет» и « привет » становятся одной фразой.
    buildReply(text) {
        const phrase = text.trim().toLowerCase();

        // Цепочка if — выполнится максимум одна ветка.
        // || — «или»: достаточно совпадения любой из фраз.
        if (phrase === 'привет' || phrase === 'здравствуй' || phrase === 'hello') {
            return 'Привет! Напиши /start, чтобы увидеть список команд.';
        }

        if (phrase === 'время' || phrase === 'time') {
            return `Сейчас ${new Date().toLocaleTimeString('ru-RU')}.`;
        }

        if (phrase === 'дата' || phrase === 'число') {
            return `Сегодня ${new Date().toLocaleDateString('ru-RU')}.`;
        }

        if (phrase === 'день') {
            const day = new Date().toLocaleDateString('ru-RU', { weekday: 'long' });
            return `Сегодня ${day}.`;
        }

        if (phrase === 'рандом' || phrase === 'random') {
            return `Твоё случайное число: ${Math.floor(Math.random() * 100) + 1}.`;
        }

        if (phrase === 'помощь' || phrase === 'help' || phrase === 'команды') {
            return 'Команды: /weather <город>, /convert <сумма> <валюта>, /currencies. Напиши /start для подробностей.';
        }

        // Ничего не подошло — эхо.
        return `Эхо: ${text}`;
    },
};
