import { token } from '../../token.mjs';

const API_URL = `https://api.telegram.org/bot${token}`;

let offset = 0;

async function checkUpdates() {
  try {
    const response = await fetch(`${API_URL}/getUpdates?offset=${offset}`);
    const data = await response.json();

    for (const update of data.result) {
      offset = update.update_id + 1;
      console.log(JSON.stringify(update, null, 2));
    }
  } catch (error) {
    console.error('Ошибка запроса:', error.message);
  }
}

console.log('Бот запущен, опрашиваю Telegram каждые 10 секунд...');
checkUpdates();


setInterval(checkUpdates, 10_000);
