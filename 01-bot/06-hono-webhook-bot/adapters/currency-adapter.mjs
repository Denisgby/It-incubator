// ============================================
// СЛОЙ ADAPTERS — клиент Frankfurter (курсы валют ЕЦБ, без ключа).
// Актуальный адрес сервиса: https://api.frankfurter.dev/v1
// (старый домен api.frankfurter.app переехал сюда с префиксом /v1).
//
// Контракты:
//   convertToUsd(amount, currency):
//     успех:   { ok: true, amount, currency, usd, date }
//     ошибка:  { ok: false, reason: 'invalid-currency' } (404) или 'error'
//   getCurrencies():
//     успех:   { ok: true, currencies: { AUD: 'Australian Dollar', ... } }
//     ошибка:  { ok: false, reason: 'error' }
// ============================================

const API_URL = 'https://api.frankfurter.dev/v1';

export const currencyAdapter = {
    // Перевод суммы из currency в USD по курсу на сегодня.
    async convertToUsd(amount, currency) {
        // USD в USD переводить незачем — не тратим запрос к API.
        if (currency === 'USD') {
            return { ok: true, amount, currency, usd: amount, date: null };
        }

        try {
            const params = new URLSearchParams({ amount, from: currency, to: 'USD' });
            const response = await fetch(`${API_URL}/latest?${params}`);

            if (!response.ok) {
                // Frankfurter отвечает 404 на неизвестную валюту.
                return {
                    ok: false,
                    reason: response.status === 404 ? 'invalid-currency' : 'error',
                };
            }

            const data = await response.json();
            return {
                ok: true,
                amount: Number(data.amount),
                currency,
                usd: Number(data.rates.USD),
                date: data.date,
            };
        } catch (error) {
            console.error('Frankfurter: ошибка запроса:', error.message);
            return { ok: false, reason: 'error' };
        }
    },

    // ⭐ Список валют, которые знает сервис (для команды /currencies).
    async getCurrencies() {
        try {
            const response = await fetch(`${API_URL}/currencies`);
            if (!response.ok) {
                return { ok: false, reason: 'error' };
            }
            return { ok: true, currencies: await response.json() };
        } catch (error) {
            console.error('Frankfurter: ошибка запроса:', error.message);
            return { ok: false, reason: 'error' };
        }
    },
};
