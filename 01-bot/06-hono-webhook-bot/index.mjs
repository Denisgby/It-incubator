// ============================================
// Учебный бэкенд на Hono + webhook для Telegram
//
// Маршруты:
//   /              — справка (help): список всех маршрутов
//   /time          — текущее время
//   /date          — текущая дата
//   /day           — день недели
//   /hello         — приветствие (?name=Имя, можно без него)
//   /random        — случайное число от 1 до 100
//   POST /webhook  — сюда Telegram присылает обновления (новые сообщения)
//   /webhook-info  — спросить у Telegram, настроен ли webhook
//   /set-webhook   — настроить webhook: /set-webhook?url=адрес
//   всё остальное  — ошибка 404 (маршрут не найден)
//
// Запуск:  node index.mjs
// Остановка: Ctrl + C
// ============================================

// hono — ядро фреймворка, @hono/node-server — адаптер для запуска на Node.js.
import { Hono } from 'hono';
import { serve } from '@hono/node-server';

// --- Токен бота ---
// process.env — доступ к ПЕРЕМЕННЫМ ОКРУЖЕНИЯ: настройкам, которые подаются
// программе снаружи (не записанным в код). Так принято хранить секреты:
// на хостинге токен зададим в панели управления, и он не попадёт в код.
// Дома переменная не задана — тогда токен берём из локального файла
// token.mjs (он в .gitignore, на хостинг не попадёт).
let token = process.env.BOT_TOKEN;

if (!token) {
    // await на верхнем уровне файла (top-level await) — можно в .mjs-модулях:
    // выполнение файла просто подождёт, пока модуль загрузится.
    ({ token } = await import('../../token.mjs'));
}

// Базовый адрес Telegram Bot API — все запросы к Telegram начинаются с него.
// ${token} — подстановка переменной внутрь строки (шаблонная строка, кавычки ` `).
const API_URL = `https://api.telegram.org/bot${token}`;

// Приложение — главный объект фреймворка, в нём регистрируются маршруты.
const app = new Hono();

// Порт: хостинги (Render и др.) сами сообщают порт через переменную
// окружения PORT — его и берём. Если переменной нет (запуск дома),
// Number(...) даст NaN, и сработает значение после ||: 3002 —
// чтобы не мешать серверам из уроков 04 (порт 3000) и 05 (3001).
const PORT = Number(process.env.PORT) || 3002;

// --- Справка (help) ---
// Сработает, когда путь в запросе пустой — то есть на http://localhost:3002/
app.get('/', (c) => {
    const help = {
        message: 'Это учебный сервер на Hono с webhook для Telegram. Вот что я умею:',
        routes: {
            '/time': 'текущее время',
            '/date': 'текущая дата',
            '/day': 'день недели',
            '/hello?name=Денис': 'приветствие (имя можно не указывать)',
            '/random': 'случайное число от 1 до 100',
            'POST /webhook': 'сюда Telegram шлёт новые сообщения (принимать, не открывать в браузере)',
            '/webhook-info': 'узнать у Telegram, какой webhook настроен для бота',
            '/set-webhook?url=...&key=...': 'настроить webhook для бота (нужен секретный ключ)',
        },
        note: 'Любой другой путь вернёт ошибку 404.',
    };
    return c.json(help);
});

// --- Текущее время ---
app.get('/time', (c) => {
    const now = new Date();
    return c.json({ time: now.toLocaleTimeString('ru-RU') });
});

// --- Текущая дата ---
app.get('/date', (c) => {
    const now = new Date();
    return c.json({ date: now.toLocaleDateString('ru-RU') });
});

// --- День недели ---
// { weekday: 'long' } — «покажи только день недели, и полностью».
app.get('/day', (c) => {
    const now = new Date();
    const day = now.toLocaleDateString('ru-RU', { weekday: 'long' });
    return c.json({ day });
});

// --- Приветствие ---
// c.req.query('name') читает параметр из адресной строки (?name=Денис).
// || — «или»: если параметра нет, берётся значение справа (по умолчанию).
app.get('/hello', (c) => {
    const name = c.req.query('name') || 'мир';
    return c.text(`Привет, ${name}!`);
});

// --- Случайное число ---
// Math.random() — дробь 0...0.999, *100 → 0...99.9, Math.floor → 0...99, +1 → 1...100.
app.get('/random', (c) => {
    const number = Math.floor(Math.random() * 100) + 1;
    return c.json({ random: number });
});

// ============================================
// Webhook для Telegram
// ============================================

// --- «Мозг» бота: какой ответ на какую фразу ---
// Функция получает текст сообщения и ВОЗВРАЩАЕТ (return) строку-ответ.
// Вынесли логику в отдельную функцию, чтобы обработчик webhook
// оставался коротким, а ответы было удобно дополнять.
function getBotReply(text) {
    // Приводим текст к нижнему регистру (toLowerCase) и убираем
    // пробелы по краям (trim). Теперь «Привет», «привет» и « привет »
    // — одна и та же фраза, удобно сравнивать.
    const phrase = text.trim().toLowerCase();

    // Цепочка if / else if / else — проверки идут сверху вниз,
    // выполнится МАКСИМУМ одна ветка, остальные пропустит.
    // Внутри условий || означает «или»: достаточно совпадения ЛЮБОЙ фразы.
    if (phrase === 'привет' || phrase === 'здравствуй' || phrase === 'hello') {
        return 'Привет! Я учебный бот. Напиши «помощь», и я расскажу, что умею.';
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
        return 'Вот что я понимаю: «привет», «время», «дата», «день», «рандом». Всё остальное повторяю за тобой.';
    }

    // Если ни одна проверка не подошла — эхо, как раньше.
    return `Эхо: ${text}`;
}

// --- Приём обновлений: POST /webhook ---
// Webhook — это «наоборот» по сравнению с polling из урока 03:
// не мы раз в секунду спрашиваем Telegram «есть новые сообщения?»,
// а Telegram САМ присылает их нам POST-запросом, как только они появляются.
// Для этого Telegram должен видеть наш сервер в интернете по публичному
// HTTPS-адресу (локальный localhost Telegram достичь не может — об этом ниже).
app.post('/webhook', async (c) => {
    // Разбираем тело запроса как JSON — обновления Telegram присылает
    // именно в этом формате.
    const update = await c.req.json();

    console.log('Пришло обновление от Telegram:');
    console.log(JSON.stringify(update, null, 2));

    // В обновлении может не быть поля message (например, это изменение
    // сообщения или служебное событие) — поэтому сначала проверяем.
    const message = update.message;
    if (message && message.text) {
        // update.message.text — текст сообщения пользователя.
        // update.message.chat.id — номер чата; именно туда шлём ответ.
        const chatId = message.chat.id;

        // «Мозг» бота выбирает ответ на фразу пользователя.
        const replyText = getBotReply(message.text);
        console.log(`Ответ бота: ${replyText}`);

        // Отвечаем через Bot API — это ОТДЕЛЬНЫЙ исходящий запрос
        // от нашего сервера к серверам Telegram.
        try {
            // try/catch — «попробуй выполнить; если будет ошибка —
            // не падай, а попади в блок catch». Ошибка сети не должна
            // ронять наш сервер.
            const tgResponse = await fetch(`${API_URL}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: chatId, text: replyText }),
            });
            const tgResult = await tgResponse.json();
            console.log('Ответ Telegram на отправку:', tgResult);
        } catch (error) {
            console.error('Не удалось отправить ответ в Telegram:', error.message);
        }
    }

    // Telegram ждёт от нас быстрый ответ 200 OK — это значит
    // «обновление принято, не присылай его повторно».
    return c.json({ ok: true });
});

// --- Информация о webhook: /webhook-info ---
// Спросим у Telegram, какой webhook сейчас настроен для нашего бота
// и не было ли ошибок доставки. Полезная «проверка связи».
app.get('/webhook-info', async (c) => {
    const response = await fetch(`${API_URL}/getWebhookInfo`);
    const result = await response.json();
    return c.json(result);
});

// --- Настройка webhook: /set-webhook?url=... ---
// Передаём Telegram публичный адрес нашего сервера, и он начнёт
// присылать обновления на него.
// ВАЖНО (безопасность): маршрут публичный, и любой, кто узнает адрес
// сервера, мог бы перенастроить webhook бота на себя. Поэтому операция
// требует секретный ключ ?key=..., который сверяется с переменной
// окружения ADMIN_KEY. На хостинге эту переменную зададим в панели
// управления (как и BOT_TOKEN). Если ADMIN_KEY не задан (учебный
// запуск дома) — проверка не мешает.
app.get('/set-webhook', async (c) => {
    const url = c.req.query('url');

    // Если параметр url не указан — это ошибка запроса.
    // Код 400 означает «неверный запрос» (клиент прислал не то).
    if (!url) {
        return c.json({
            error: 'Укажи параметр url',
            example: '/set-webhook?url=https://твой-адрес/webhook',
        }, 400);
    }

    // Сверяем ключ. 401 — код «не авторизован» (доступ запрещён).
    if (process.env.ADMIN_KEY && c.req.query('key') !== process.env.ADMIN_KEY) {
        return c.json({ error: 'Неверный или отсутствующий ключ ?key=' }, 401);
    }

    const response = await fetch(`${API_URL}/setWebhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
    });
    const result = await response.json();
    return c.json(result);
});

// --- Ошибка 404 ---
// ВАЖНО: регистрируется ПОСЛЕДНИМ — '*' поймал бы все запросы,
// если бы стоял выше. Дошедший сюда запрос не подошёл ни к одному
// маршруту выше, значит путь неверный.
app.all('*', (c) => {
    return c.json({
        error: 'Маршрут не найден',
        path: c.req.path,
        hint: 'Открой http://localhost:3002/ — там список доступных маршрутов',
    }, 404);
});

// Запуск сервера.
serve({ fetch: app.fetch, port: PORT }, (info) => {
    console.log(`Сервер с webhook запущен! http://localhost:${info.port}`);
    console.log('Открой http://localhost:3002/ — там справка по маршрутам.');
});
