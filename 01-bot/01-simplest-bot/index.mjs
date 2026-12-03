import { token } from '../../token.mjs';

fetch(`https://api.telegram.org/bot${token}/getUpdates`)
  .then(r => r.json())
  .then(data => console.log(JSON.stringify(data, null, 2)));
