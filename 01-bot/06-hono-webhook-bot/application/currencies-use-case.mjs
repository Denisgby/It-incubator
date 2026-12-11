// ============================================
// СЛОЙ APPLICATION — сценарий /currencies (⭐ задание со звёздочкой).
//
// Показывает список валют, которые знает Frankfurter, — чтобы
// пользователю было понятно, что можно передавать в /convert.
// Использует тот же бесплатный API без ключа, что и /convert.
// ============================================

import { currencyAdapter } from '../adapters/currency-adapter.mjs';
import { telegramAdapter } from '../adapters/telegram-adapter.mjs';

export const currenciesUseCase = {
    async execute(chatId) {
        const result = await currencyAdapter.getCurrencies();

        if (!result.ok) {
            await telegramAdapter.sendMessage(chatId, 'Сервис курсов сейчас недоступен, попробуй позже.');
            return;
        }

        // Object.entries(obj) превращает объект в массив пар [ключ, значение]:
        // { AUD: 'Australian Dollar', ... } → [['AUD', 'Australian Dollar'], ...]
        // .map преобразует каждую пару в строку вида «AUD — Australian Dollar».
        const lines = Object.entries(result.currencies)
            .map(([code, name]) => `${code} — ${name}`);

        await telegramAdapter.sendMessage(
            chatId,
            'Валюты для /convert:\n' + lines.join('\n'),
        );
    },
};
