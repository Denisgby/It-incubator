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

async function main() {
  console.log('Бот запущен, опрашиваю Telegram каждые 10 секунд...');

  while (true) {
    await checkUpdates();
    await new Promise((resolve) => setTimeout(resolve, 10_000));
  }
}

main();
