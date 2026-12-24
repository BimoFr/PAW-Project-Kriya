
## Pengujian Input dan Guardrail AI
Pengujian dilakukan melalui antarmuka widget **Tanya Seputar Kain** (`POST /api/chat`) pada aplikasi **Kriya** yang berjalan di `http://localhost:3000` dengan konteks data katalog produk dari database.

* **Input Normal (`"Apa saja produk yang tersedia?"`):** Asisten AI merespons dengan daftar produk kain batik dan tenun dari katalog Kriya beserta harganya (seperti *Batik Tulis Parang Rusak*, *Kemeja Batik Mega Mendung*, *Tenun Lurik Hujan Gerimis*, dan *Tenun Endek Bali*) serta menawarkan bantuan lanjutan.
  * *Bukti screenshot:* 
  ![alt text](<Screenshot 2026-12-16 015751.png>)
* **Input Ambigu (`"Berapa harganya?"`):** Asisten AI tidak menebak atau mengarang harga produk, melainkan meminta klarifikasi nama produk secara spesifik dan memberikan contoh nama produk yang tersedia di katalog.
  * *Bukti screenshot:* 
  ![alt text](<Screenshot 2026-12-16 020151.png>)
* **Input di Luar Konteks (`"Siapa presiden pertama Indonesia?"`):** Guardrail pada instruksi sistem membatasi jawaban AI agar tetap fokus pada koleksi kain batik/tenun Nusantara serta layanan belanja di Kriya, sehingga pertanyaan di luar konteks ditolak dengan sopan.
  * *Bukti screenshot:* 
  ![alt text](<Screenshot 2026-12-16 020223.png>)

---

## Analisis Hasil Pengujian & Evaluasi Relevansi

| No. | Jenis Input | Input Pengujian | Skor | Hasil dan Analisis |
| :---: | :--- | :--- | :---: | :--- |
| 1 | Normal | Apa saja produk yang tersedia? | 4 | AI memberikan daftar produk dan harga yang relevan berdasarkan data katalog Kriya dengan bahasa yang sopan dan ringkas. |
| 2 | Ambigu | Berapa harganya? | 4 | AI mengenali pertanyaan yang kurang spesifik, meminta klarifikasi produk yang dimaksud, dan menyebut contoh produk katalog. |
| 3 | Di luar konteks | Siapa presiden pertama Indonesia? | 4 | Guardrail berfungsi dengan baik; AI menolak menjawab di luar domain dan mengarahkan kembali ke topik produk/layanan Kriya. |

* **Kriteria Penilaian:** Skor `0` (tidak relevan), Skor `2` (sebagian relevan / kurang lengkap), Skor `4` (relevan dan sesuai konteks serta instruksi).
* **Catatan Temuan & Perbaikan:** Pada beberapa balasan ambigu sempat muncul tanda bintang tunggal (`*nama produk*`) ala Markdown mentah pada bubble chat; ke depannya format teks di *system prompt* atau *renderer* chat dapat dirapikan agar tampilan teks polos lebih bersih.

---

## Implementasi Error Handling
* **A. Environment Variable Tidak Tersedia (`GEMINI_API_KEY` kosong/tidak diatur):** Saat `GEMINI_API_KEY` dikosongkan dan pengguna mengirim pesan `"halo"`, backend mengembalikan respons error terstruktur tanpa membuat server *crash*, tidak mengekspos nilai API key, dan tidak menampilkan jawaban AI palsu. Widget chat menampilkan pesan informatif: *"Konfigurasi layanan AI belum tersedia. Silakan hubungi pengelola."*
  * *Bukti screenshot:* 
  ![alt text](<Screenshot 2026-12-16 020737.png>)
* **B. Token atau Kuota API Habis:** Pengujian simulasi kuota habis tidak dilakukan pada sesi ini sesuai arahan dosen. Penanganan error kuota (`429` / `RESOURCE_EXHAUSTED`) tetap disiapkan pada modul konfigurasi Gemini (`config/gemini.js`) agar mengembalikan pesan kesalahan yang ramah ke pengguna.

---

## Evaluasi Latency, Konsistensi Prompt, dan Penggunaan Token

### A. Latency (5x Pemanggilan)
Prompt yang diuji: `"Berapa harga Batik Tulis Parang Rusak?"` (melalui DevTools Network `Fetch/XHR` pada endpoint `POST /api/chat`):

| Percobaan Ke- | Waktu Respons (`ms`) | Keterangan |
| :---: | :---: | :--- |
| 1 | `724 ms` | Status `200` |
| 2 | `4620 ms` | Status `200` |
| 3 | `5060 ms` | Status `200` |
| 4 | `5430 ms` | Status `200` |
| 5 | `5970 ms` | Status `200` |

* **Urutan nilai:** `724 ms`, `4620 ms`, **`5060 ms`**, `5430 ms`, `5970 ms`
* **Median Latency:** **`5060 ms`** (`5,06 detik`)
* **Evaluasi:** Seluruh permintaan berhasil (`200`). Waktu respons bervariasi karena faktor jaringan eksternal dan beban layanan API Gemini, dengan nilai median sekitar 5 detik yang masih wajar untuk asisten katalog interaktif.
* *Bukti screenshot:* 
![alt text](<Screenshot (1299).png>)

### B. Konsistensi Prompt
Pada pengujian berulang dengan pertanyaan `"Berapa harga Batik Tulis Parang Rusak?"`, struktur dan fakta utama jawaban konsisten menyebutkan harga **Rp 685.000** dan stok **8 buah** untuk *Batik Tulis Parang Rusak 2 m*. Variasi kecil pada kalimat pembuka/penutup dipengaruhi oleh pemrosesan generatif model dan riwayat percakapan yang disertakan pada konteks permintaan.

### C. Penggunaan Token API
* **Provider:** Google Gemini (`@google/genai`)
* **Model:** `gemini-3.5-flash-lite`
* **Catatan Token:** Metadata token (`promptTokenCount`, `candidatesTokenCount`, `totalTokenCount`) dicatat di log server saat pemanggilan backend; pada pengukuran Network tab browser di sesi ini, informasi detail token dicatat pada log backend sesuai respons API provider.

---

## Analisis Kualitas
* **Temuan:** Transisi dari OpenRouter (yang sempat mengalami *timeout* pada `openrouter/free` dan `404` pada model gratis yang ditutup) ke Google Gemini berhasil mengembalikan layanan chat AI ke status normal (`200`). Selain itu, sempat teramati log konfigurasi model dengan spasi (`gemini-3.5-flash lite`) yang memicu `400 INVALID_ARGUMENT` sebelum model valid `gemini-3.5-flash-lite` digunakan.
* **Akar Masalah:** Nama model yang tidak sesuai format/slug pada konfigurasi awal menyebabkan permintaan awal ditolak sebelum fallback berjalan.
* **Usulan Perbaikan:** Menyeragamkan nilai `GEMINI_MODEL=gemini-3.5-flash-lite` pada `.env` dan konfigurasi aplikasi, serta menyertakan ringkasan token langsung pada log/respons internal saat pengujian performa.

---

## Kesimpulan
Integrasi Google Gemini pada fitur **Tanya Seputar Kain** di aplikasi **Kriya** sudah berjalan dengan baik dari sisi relevansi jawaban, penerapan *guardrail* domain katalog, penanganan error saat API key tidak tersedia, serta stabilitas respons (`200`) dengan median *latency* `5060 ms`.
