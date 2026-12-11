// ============================================
// СЛОЙ ADAPTERS — клиент WeatherAPI.com (текущая погода).
// Ходит во внешний API и возвращает ДАННЫЕ, а не текст для пользователя:
// оформление сообщения — работа слоя application.
//
// Контракт метода getCurrentWeather (что он возвращает):
//   успех:              { ok: true, city, country, tempC, feelsC, condition, windKph, humidity }
//   город не найден:    { ok: false, reason: 'not-found' }
//   прочая ошибка:      { ok: false, reason: 'error' }  (сеть, ключ, сбой сервиса)
// ============================================

import { config } from '../config.mjs';

const API_URL = 'https://api.weatherapi.com/v1/current.json';

export const weatherAdapter = {
    async getCurrentWeather(city) {
        try {
            // URLSearchParams собирает строку параметров и сам кодирует
            // кириллицу и пробелы (%D0%9C...), нам вручную это делать не нужно.
            const params = new URLSearchParams({
                key: config.weatherApiKey,
                q: city,
                lang: 'ru', // просим описание погоды на русском
            });
            const response = await fetch(`${API_URL}?${params}`);

            // ВАЖНО: fetch НЕ бросает исключение на кодах 4xx/5xx (404, 503...).
            // Статус нужно проверять самому — через response.ok (true только на 2xx).
            if (!response.ok) {
                // Ответ об ошибке тоже пробуем разобрать (там структура вида
                // {"error":{"code":1006,"message":"No matching location found."}}).
                // ?. — optional chaining: если какого-то поля нет, будет undefined,
                // а не ошибка. .catch — если тело вообще не JSON.
                const errorBody = await response.json().catch(() => null);
                // Детали ошибки — в лог сервера: без них невозможно понять,
                // почему внешний API отказал (ключ? город? сбой?).
                console.error('WeatherAPI: HTTP', response.status, JSON.stringify(errorBody));
                const code = errorBody?.error?.code;
                // Код 1006 у WeatherAPI — именно «город не найден».
                return code === 1006
                    ? { ok: false, reason: 'not-found' }
                    : { ok: false, reason: 'error' };
            }

            const data = await response.json();
            return {
                ok: true,
                city: data.location.name,      // название города из ответа
                country: data.location.country,
                tempC: data.current.temp_c,    // температура, °C
                feelsC: data.current.feelslike_c, // ощущается как
                condition: data.current.condition.text, // «Облачно» и т.п. (на русском — lang=ru)
                windKph: data.current.wind_kph,
                humidity: data.current.humidity,
            };
        } catch (error) {
            // Сюда попадём при обрыве сети, DNS-ошибке и т.п.
            console.error('WeatherAPI: ошибка запроса:', error.message);
            return { ok: false, reason: 'error' };
        }
    },
};
