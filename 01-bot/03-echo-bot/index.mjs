// Импортируем токен из файла token.mjs в корне проекта.
// import — подключение кода из другого файла.
// ../../ означает «на две папки вверх» от текущего файла.
import { token } from '../../token.mjs';

// Базовый адрес Telegram Bot API — все запросы начинаются с него.
// ${token} — подстановка значения переменной внутрь строки (шаблонная строка, кавычки ` `).
const API_URL = `https://api.telegram.org/bot${token}`;

// С какого апдейта читать очередь. 0 = с самого начала.
// После каждого обработанного сообщения будем сдвигать его вперёд.
let offset = 0;

// Отправка сообщения в Telegram.
// async — у функции внутри есть асинхронные операции (сеть),
// и в ней можно использовать await («подожди результат»).
async function sendMessage(chatId, text) {
  // fetch — встроенная функция HTTP-запросов.
  // await ждёт, пока сервер ответит, и только потом идёт дальше.
  await fetch(`${API_URL}/sendMessage`, {
    method: 'POST', // POST = «отправляю данные», а не просто запрашиваю
    headers: { 'Content-Type': 'application/json' }, // сообщаем серверу: «внутри JSON»
    // JSON.stringify превращает объект в строку JSON — в таком виде данные едут по сети
    body: JSON.stringify({ chat_id: chatId, text }),
  });
}

// Проверка новых сообщений
async function checkUpdates() {
  // try/catch — «попробуй выполнить; если случится ошибка — не упади, а попади в catch»
  try {
    // Спрашиваем у Telegram новые апдейты, начиная с offset
    const response = await fetch(`${API_URL}/getUpdates?offset=${offset}`);

    // response — «сырой» ответ сервера. .json() распаковывает его в объект JS.
    // Это тоже асинхронная операция — нужен await.
    const data = await response.json();

    // data.ok === false — Telegram вернул ошибку (например, 409 Conflict)
    if (!data.ok) {
      // throw «бросает» ошибку — она поймается в catch ниже
      throw new Error(`Telegram API: ${data.description}`);
    }

    // data.result — массив новых апдейтов. for...of — цикл «для каждого элемента»
    for (const update of data.result) {
      // Помечаем апдейт обработанным: следующий запрос начнётся со СЛЕДУЮЩЕГО.
      // Без этого Telegram присылал бы одни и те же сообщения снова и снова.
      offset = update.update_id + 1;

      const message = update.message;

      // message?.text — «optional chaining»: если message нет,
      // получим undefined вместо падения с ошибкой.
      // continue — пропустить остаток цикла и взять следующий апдейт.
      // Так отсеиваем стикеры, GIF, фото — всё, где нет текста.
      if (!message?.text) continue;

      // Печатаем сообщение в терминал
      console.log(`${message.from.first_name}: ${message.text}`);

      // Отвечаем тем же текстом в тот же чат — это и есть эхо
      await sendMessage(message.chat.id, message.text);
    }
  } catch (error) {
    // Сюда попадаем при любой ошибке в try: нет интернета, ошибка API и т.д.
    // Бот не падает, а пишет ошибку и продолжает работу.
    console.error('Ошибка запроса:', error.message);
  }
}

// Главная функция — точка входа бота
async function main() {
  console.log('Эхо-бот запущен, отвечаю каждые 2 секунды...');

  // Бесконечный цикл — бот работает, пока его не остановят (Ctrl + C).
  // Именно цикл (а не setInterval) гарантирует: следующий запрос начнётся
  // только после завершения предыдущего — и 409 Conflict не случится.
  while (true) {
    // 1. Проверяем новые сообщения и отвечаем на них
    await checkUpdates();

    // 2. Ждём 2 секунды.
    // setTimeout сам не умеет работать с await, поэтому оборачиваем
    // его в Promise: «вызови resolve через 2000 миллисекунд».
    // 2_000 — то же самое, что 2000; подчёркивание для читаемости.
    await new Promise((resolve) => setTimeout(resolve, 2_000));
  }
}

// Запускаем бота
main();
