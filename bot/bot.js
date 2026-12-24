const bot = require('../config/telegram');
const registerStartHandler = require('./handlers/start.handler');
const registerStokHandler = require('./handlers/stok.handler');
const registerPesananHandler = require('./handlers/pesanan.handler');

let isStarted = false;

function startBot() {
  if (!bot || isStarted) {
    return;
  }

  registerStartHandler(bot);
  registerStokHandler(bot);
  registerPesananHandler(bot);

  bot.on('polling_error', (err) => {
    console.error('[Telegram Polling Error]:', err.message);
  });

  isStarted = true;
  console.log('🤖 Bot Telegram Kriya aktif (Long Polling) - notifikasi order, /stok, & /pesanan');
}

function stopBot() {
  if (bot && isStarted) {
    bot.stopPolling();
    isStarted = false;
  }
}

module.exports = { startBot, stopBot };