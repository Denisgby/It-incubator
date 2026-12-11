// ============================================
// ТОЧКА ВХОДА — запускает бота.
//
// Вся «сборка» уже произошла внутри слоёв (объекты созданы в своих
// файлах), поэтому здесь минимум: берём порт из config и стартуем
// HTTP-сервер на presentation-слое.
//
// Запуск:  node index.mjs
// Остановка: Ctrl + C
// ============================================

import { serve } from '@hono/node-server';

import { config } from './config.mjs';
import { app } from './presentation/app.mjs';

serve({ fetch: app.fetch, port: config.port }, (info) => {
    console.log(`Бот запущен! http://localhost:${info.port}`);
    console.log('Telegram шлёт обновления на POST /webhook (при настроенном webhook).');
});
