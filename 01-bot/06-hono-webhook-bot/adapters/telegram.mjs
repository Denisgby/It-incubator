// ============================================
// СЛОЙ ADAPTERS (адаптеры) — мостик к внешнему миру
//
// Здесь живёт всё, что касается чужих сервисов: адреса API,
// формат запросов, fetch. Другие слои про эти детали НЕ знают —
// они просто вызывают готовые функции sendMessage, getWebhookInfo,
// setWebhook. Если Telegram завтра поменяет адрес API — править
// придётся только этот файл.
// ============================================

// Фабрика клиента Telegram Bot API.
// Фабрика — функция, которая создаёт и настраивает объект.
// Токен подаём ПРИ СОЗДАНИИ — это называется внедрением зависимости:
// модуль не добывает секрет сам, а получает его снаружи.
// export — ключевое слово, разрешающее другим файлам импортировать
// эту функцию через import.
export function createTelegramClient(token) {
    // Базовый адрес API собирается ОДИН раз при создании клиента
    // и хранится внутри — снаружи его никто не видит и не трогает.
    const API_URL = `https://api.telegram.org/bot${token}`;

    // Отправка текстового сообщения в указанный чат.
    // Ошибки сети перехватываем ЗДЕСЬ: адаптер сам отвечает
    // за «грязную» работу со связью, чтобы не ронять сервер.
    async function sendMessage(chatId, text) {
        try {
            const response = await fetch(`${API_URL}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: chatId, text }),
            });
            return await response.json();
        } catch (error) {
            console.error('Telegram: не удалось отправить сообщение:', error.message);
            return null; // вместо падения вернём «пустой результат»
        }
    }

    // Справка о webhook: настроен ли он и не было ли ошибок доставки.
    async function getWebhookInfo() {
        const response = await fetch(`${API_URL}/getWebhookInfo`);
        return await response.json();
    }

    // Настройка webhook: просим Telegram слать обновления на указанный url.
    async function setWebhook(url) {
        const response = await fetch(`${API_URL}/setWebhook`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url }),
        });
        return await response.json();
    }

    // Возвращаем «лицевую сторону» клиента — только три функции.
    // Внутренности (API_URL, детали fetch) остаются скрытыми —
    // это называется инкапсуляцией.
    return { sendMessage, getWebhookInfo, setWebhook };
}
