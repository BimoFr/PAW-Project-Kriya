const config = require('../../config');
const produkService = require('../../services/produkService');

function registerStokHandler(bot) {
  bot.onText(/\/stok/, async (msg) => {
    const chatId = msg.chat.id;
    const adminChatId = config.telegram.chatId;

    // Batasi command administratif hanya untuk admin
    if (String(chatId) !== String(adminChatId)) {
      return;
    }

    try {
      const produkList = await produkService.getAllProduk();
      const text = produkService.formatDaftarStokText(produkList);
      await bot.sendMessage(chatId, `📦 Stok Produk ${config.appName} Saat Ini:\n\n${text}`);
    } catch (err) {
      console.error('[Telegram /stok Error]:', err.message);
      await bot.sendMessage(chatId, 'Gagal mengambil data stok produk. Silakan coba lagi.');
    }
  });
}

module.exports = registerStokHandler;