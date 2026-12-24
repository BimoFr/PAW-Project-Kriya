const config = require('../../config');
const pesananService = require('../../services/pesananService');

function registerPesananHandler(bot) {
  bot.onText(/\/pesanan/, async (msg) => {
    const chatId = msg.chat.id;
    const adminChatId = config.telegram.chatId;

    // Batasi command administratif hanya untuk admin
    if (String(chatId) !== String(adminChatId)) {
      return;
    }

    try {
      const daftarPesanan = await pesananService.getPesananTerbaru(5);
      const text = pesananService.formatDaftarPesananText(daftarPesanan);
      await bot.sendMessage(chatId, `🧾 5 Pesanan Terbaru ${config.appName}:\n\n${text}`);
    } catch (err) {
      console.error('[Telegram /pesanan Error]:', err.message);
      await bot.sendMessage(chatId, 'Gagal mengambil data pesanan. Silakan coba lagi.');
    }
  });
}

module.exports = registerPesananHandler;