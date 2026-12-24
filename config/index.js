const path = require('path');
require('dotenv').config();

const dialect = process.env.DB_DIALECT || 'mysql';

module.exports = {
  port: process.env.PORT || 3000,
  appName: 'Kriya',
  tagline: 'Batik & tenun karya pengrajin Nusantara',
  logFile: path.join(__dirname, '..', 'logs', 'logger.md'),
  db: {
    dialect,
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || (dialect === 'postgres' ? 5432 : 3306),
    name: process.env.DB_NAME || 'kriya_db',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  },
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  adminWhatsapp: (process.env.ADMIN_WHATSAPP || '').replace(/[^0-9]/g, ''),
  telegram: {
    botToken: (process.env.TELEGRAM_BOT_TOKEN || '').trim(),
    chatId: (process.env.TELEGRAM_CHAT_ID || process.env.ADMIN_TELEGRAM_CHAT_ID || '').trim(),
  },
};