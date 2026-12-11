// ============================================
// СЛОЙ APPLICATION — сценарий /weather <город>.
//
// Логика: проверить ввод → спросить данные у weather-adapter →
// оформить понятное сообщение → отправить через telegram-adapter.
// На ЛЮБОЙ некорректный ввод и сбой API пользователь получает текст,
// а не тишину: бот не падает и не молчит.
// ============================================

import { weatherAdapter } from '../adapters/weather-adapter.mjs';
import { telegramAdapter } from '../adapters/telegram-adapter.mjs';

export const weatherUseCase = {
    async execute(chatId, city) {
        // Валидация ввода — задача application: пустой город
        // в API отправлять бессмысленно.
        if (!city) {
            await telegramAdapter.sendMessage(chatId, 'Укажи город: /weather Минск');
            return; // досрочно выходим: ответ уже отправлен
        }

        const weather = await weatherAdapter.getCurrentWeather(city);

        if (!weather.ok) {
            // Разные причины неудачи — разные понятные сообщения.
            const text = weather.reason === 'not-found'
                ? `Не нашёл город «${city}» — проверь название.`
                : 'Сервис погоды сейчас недоступен, попробуй позже.';
            await telegramAdapter.sendMessage(chatId, text);
            return;
        }

        const text = `Погода в ${weather.city} (${weather.country}): ${weather.tempC}°C, ${weather.condition}. `
            + `Ощущается как ${weather.feelsC}°C, ветер ${weather.windKph} км/ч, влажность ${weather.humidity}%.`;
        await telegramAdapter.sendMessage(chatId, text);
    },
};
