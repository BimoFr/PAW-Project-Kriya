require('dotenv').config();
const TelegramBotModule = require('node-telegram-bot-api');
const TelegramBot =
  TelegramBotModule?.default ||
  TelegramBotModule?.TelegramBot ||
  TelegramBotModule;

const isTest = process.env.NODE_ENV === 'test' || Boolean(process.env.VITEST);
const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const isPlaceholder = !token || token === 'your_bot_token' || token === 'isi-token-dari-botfather';

if (!isTest && isPlaceholder) {
  console.warn('[Telegram] TELEGRAM_BOT_TOKEN belum diset di .env, bot Telegram tidak aktif.');
}

if (!isTest && !isPlaceholder && typeof TelegramBot !== 'function') {
  throw new TypeError(
    `[Telegram] Import node-telegram-bot-api bukan constructor. Keys: ${Object.keys(TelegramBotModule || {}).join(', ')}`
  );
}

// Long Polling aktif saat server berjalan (non-test), tanpa perlu webhook HTTPS
const bot = !isTest && !isPlaceholder
  ? new TelegramBot(token, { polling: true })
  : null;

module.exports = bot;