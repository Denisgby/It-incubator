// ============================================
// СЛОЙ APPLICATION — сценарий (use case) /start.
//
// Use case — один пользовательский сценарий = один объект в одном файле.
// Текст ответа формируется ЗДЕСЬ (application владеет формулировками),
// отправка — через adapters. Presentation только вызывает execute(chatId).
// ============================================

import { telegramAdapter } from '../adapters/telegram-adapter.mjs';

export const startUseCase = {
    async execute(chatId) {
        // Многострочный текст удобно собрать из массива строк.
        // join('\n') склеивает элементы в одну строку, вставляя
        // между ними перевод строки (\n).
        const text = [
            'Привет! Я учебный бот.',
            '',
            'Команды:',
            '/weather <город> — погода сейчас (например, /weather Минск)',
            '/convert <сумма> <валюта> — перевод в доллары (например, /convert 100 EUR)',
            '/currencies — список валют для /convert',
            '',
            'А ещё понимаю слова: привет, время, дата, день, рандом, помощь.',
        ].join('\n');

        await telegramAdapter.sendMessage(chatId, text);
    },
};
