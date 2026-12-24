const produkModel = require('../models/produkModel');
const { formatRupiah } = require('../utils/format');

async function getAllProduk(filter) {
  return produkModel.getAll(filter);
}

function formatDaftarStokText(produkList) {
  if (!produkList || produkList.length === 0) {
    return 'Belum ada produk yang terdaftar di katalog Kriya.';
  }

  const totalStok = produkList.reduce((acc, item) => acc + Number(item.stok || 0), 0);

  const baris = produkList.map((p) => {
    const stok = Number(p.stok || 0);
    let infoStok = `Stok: ${stok} pcs`;
    if (stok === 0) infoStok = 'HABIS';
    else if (stok <= 3) infoStok = `Stok: ${stok} pcs ⚠️ MENIPIS`;

    return `#${p.id} — ${p.nama} (${p.kategori})\n${formatRupiah(p.harga)} | ${infoStok}`;
  });

  return [
    `Total Produk: ${produkList.length} | Total Unit: ${totalStok}`,
    '',
    ...baris,
  ].join('\n\n');
}

module.exports = {
  getAllProduk,
  formatDaftarStokText,
};