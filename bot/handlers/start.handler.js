const config = require('../../config');

function registerStartHandler(bot) {
  bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const adminChatId = config.telegram.chatId;

    if (String(chatId) !== String(adminChatId)) {
      bot.sendMessage(
        chatId,
        `Halo! Bot ini khusus untuk admin ${config.appName}. Untuk melihat katalog dan berbelanja kain batik/tenun, silakan kunjungi website kami.`
      );
      return;
    }

    const text = [
      `👋 Halo Admin! Bot ${config.appName} siap digunakan.`,
      '',
      'Perintah yang tersedia:',
      '/start - Menampilkan informasi bot',
      '/stok - Cek stok seluruh produk katalog secara real-time',
      '/pesanan - Lihat 5 pesanan terbaru',
      '',
      'Kamu juga akan otomatis menerima notifikasi di sini setiap ada pesanan baru dari web.',
    ].join('\n');

    bot.sendMessage(chatId, text);
  });
}

module.exports = registerStartHandler;