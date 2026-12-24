const config = require('../config');
const bot = require('../config/telegram');
const { Pesanan } = require('../models');
const { formatRupiah } = require('../utils/format');

async function getPesananTerbaru(limit = 5) {
  return Pesanan.findAll({
    order: [['id', 'DESC']],
    limit,
  });
}

function formatDaftarPesananText(daftarPesanan) {
  if (!daftarPesanan || daftarPesanan.length === 0) {
    return 'Belum ada pesanan masuk di Kriya.';
  }

  return daftarPesanan
    .map((p, idx) =>
      `${idx + 1}. ${p.kode_pesanan} — ${p.nama_pembeli}\n` +
      `   Total: ${formatRupiah(p.total_harga)} | Status: ${p.status}`
    )
    .join('\n\n');
}

async function kirimNotifikasiPesananBaru({
  kodePesanan,
  namaPembeli,
  whatsapp,
  alamat,
  items,
  totalHarga,
  status,
}) {
  const adminChatId = config.telegram.chatId;

  if (!bot || !adminChatId || adminChatId === 'your_chat_id') {
    console.warn('[Telegram] Notifikasi dilewati (bot atau TELEGRAM_CHAT_ID belum diset).');
    return;
  }

  const rincianItem = (items || [])
    .map((item) => {
      const sisa = typeof item.sisaStok === 'number'
        ? ` (sisa stok: ${item.sisaStok}${item.sisaStok <= 3 ? ' ⚠️ MENIPIS' : ''})`
        : '';
      return `- ${item.nama} (${item.qty}x) = ${formatRupiah(item.subtotal)}${sisa}`;
    })
    .join('\n');

  const pesan = [
    '🔔 PESANAN BARU — KRIYA',
    '',
    `Kode Pesanan: ${kodePesanan}`,
    `Nama Pembeli: ${namaPembeli}`,
    `WhatsApp: ${whatsapp}`,
    `Alamat: ${alamat}`,
    '',
    'Daftar Produk:',
    rincianItem || '-',
    '',
    `Total: ${formatRupiah(totalHarga)}`,
    `Status: ${status || 'Menunggu Verifikasi'}`,
  ].join('\n');

  try {
    await bot.sendMessage(adminChatId, pesan);
  } catch (err) {
    // Fail-safe: error Telegram hanya dicatat ke log agar transaksi checkout tetap sukses
    console.error('[Telegram] Gagal kirim notifikasi pesanan baru:', err.message);
  }
}

async function kirimNotifikasiStatusPesanan({ kodePesanan, namaPembeli, statusLama, statusBaru }) {
  const adminChatId = config.telegram.chatId;
  if (!bot || !adminChatId || adminChatId === 'your_chat_id') return;

  const pesan = [
    '🔄 PERUBAHAN STATUS PESANAN — KRIYA',
    '',
    `Kode Pesanan: ${kodePesanan}`,
    `Nama Pembeli: ${namaPembeli}`,
    `Status: ${statusLama} → ${statusBaru}`,
  ].join('\n');

  try {
    await bot.sendMessage(adminChatId, pesan);
  } catch (err) {
    console.error('[Telegram] Gagal kirim notifikasi perubahan status:', err.message);
  }
}

module.exports = {
  getPesananTerbaru,
  formatDaftarPesananText,
  kirimNotifikasiPesananBaru,
};