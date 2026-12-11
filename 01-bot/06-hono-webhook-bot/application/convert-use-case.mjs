// ============================================
// СЛОЙ APPLICATION — сценарий /convert <сумма> <валюта>.
//
// Переводит сумму из указанной валюты в USD по курсу Frankfurter.
// Валидация: сумма — число больше нуля, валюта — непустая строка.
// ============================================

import { currencyAdapter } from '../adapters/currency-adapter.mjs';
import { telegramAdapter } from '../adapters/telegram-adapter.mjs';

export const convertUseCase = {
    async execute(chatId, amountRaw, currencyRaw) {
        // Number('abc') даст NaN (не-число) — отлавливаем через Number.isNaN.
        const amount = Number(amountRaw);
        if (!amountRaw || Number.isNaN(amount) || amount <= 0) {
            await telegramAdapter.sendMessage(chatId, 'Укажи сумму числом: /convert 100 EUR');
            return;
        }

        if (!currencyRaw) {
            await telegramAdapter.sendMessage(chatId, 'Укажи валюту: /convert 100 EUR');
            return;
        }

        // Коды валют принято писать заглавными (eur → EUR): приводим регистр,
        // чтобы пользователь не зависел от того, как он написал.
        const currency = currencyRaw.toUpperCase();

        const result = await currencyAdapter.convertToUsd(amount, currency);

        if (!result.ok) {
            const text = result.reason === 'invalid-currency'
                ? `Не знаю такую валюту «${currency}». Список доступных: /currencies`
                : 'Сервис курсов сейчас недоступен, попробуй позже.';
            await telegramAdapter.sendMessage(chatId, text);
            return;
        }

        // Округляем до 2 знаков и убираем лишние нули: 108.80 → 108.8.
        const usd = parseFloat(result.usd.toFixed(2));
        const dateNote = result.date ? ` (курс на ${result.date})` : '';
        await telegramAdapter.sendMessage(chatId, `${amount} ${currency} = ${usd} USD${dateNote}`);
    },
};
