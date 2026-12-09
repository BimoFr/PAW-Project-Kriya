**1. Validasi Input Server-Side**

Masukkan angka dengan nilai yang sangat besar pada field yang menerima angka.

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/cb957fa3-706a-457c-9a94-465956918d17" /><img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/fa53836c-1c6e-40a2-9c75-7bb22d956b23" />
<img width="1912" height="1018" alt="image" src="https://github.com/user-attachments/assets/2d1e245d-c51e-4035-8553-d0de19772b74" />

Isi seluruh field kecuali satu field, kemudian lakukan submit.
<img width="1917" height="1030" alt="image" src="https://github.com/user-attachments/assets/ce4c43bb-32f3-485a-bd8f-f07ee472671a" />

tipe data yang tidak sesuai dengan ketentuan field. (saat memasukkan angka pada input nama itu tidak bisa)
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/5c1ffcae-eea2-4798-8323-0ad41b75af16" />

kirim input kosong secara langsung
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/b0317041-42ab-4221-8f09-677a4a06fcc5" />
**Dari hasil uji pertama pada projek kriya saya berstatus aman**

**2. Sanitasi Input (Input Sanitization)**
Masukkan teks dengan spasi di bagian depan dan belakang, misalnya Batik Parang
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/ca2a0475-1a11-4e2f-a36e-222dde8b0402" />
Pemangkasan spasi berlebih (.trim()): Saat produk "   Batik Parang   " disimpan lalu dibuka kembali di modal Ubah produk, spasi di awal dan akhir sudah otomatis terpotong menjadi "Batik Parang"

Masukkan teks yang mengandung simbol HTML, misalnya <b>tes</b>.
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/6230f508-e3bf-45a2-8060-c49b785001a2" />
Input <b>tes</b> Kain Batik Tulis pada kolom pencarian diproses sebagai teks pencarian biasa ("Kain yang dicari tidak ditemukan") tanpa merusak struktur tampilan maupun menjalankan tag HTML.|

**3. HTML Escaping**
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/2c6eb0d8-52ba-4ca8-99a6-720c01f42f4f" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/6b0eedc8-2477-4ff2-86e6-07b48724a725" />
- Tag <b> dan </b> tampil apa adanya sebagai teks biasa pada daftar produk tanpa dieksekusi browser sebagai elemen HTML.
- String HTML tampil sebagai teks mentah tanpa merender gambar rusak maupun memicu popup alert(1)

Bandingkan Dua Jenis Output EJS
<%- p.nama %>
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/4bc809c9-5269-402e-a75b-4df326cc0d1d" />
localhost:3000 says: 1 muncul karena tag img src=x onerror=alert(1) dirender langsung sebagai HTML aktif tanpa escaping.

<%= p.nama %>
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/f50e7496-9528-4c0c-8219-7e1fc58df82b" />
pop popup alert(1) tidak lagi muncul.

**4. SQL Injection**
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/d102c7fa-79b2-4378-ab56-a4cfb5469c45" />
Saat payload ' OR '1'='1 dikirimkan pada form Masuk Pengelola, server menolak permintaan dengan status 401 Unauthorized dan menampilkan pesan Username atau password salah.

**5. XSS (Cross-Site Scripting)**
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/7e3b1c32-9a50-4cfd-b4ff-38385b1bff6d" />
Pengujian injeksi tag <script> untuk mencoba membaca cookie sesi pengguna melalui widget Chat AI. Input berhasil dinetralkan dan ditampilkan apa adanya sebagai teks biasa di dalam bubble percakapan tanpa eksekusi kode JavaScript di browser.

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/13f2d208-ed61-4bea-9778-2ab9df22d029" />
Pengujian Cross-Site Scripting (XSS) pada kolom pesan widget Asisten Katalog menggunakan tag gambar dengan atribut event handler onerror. Aplikasi merender input sebagai teks mentah tanpa menyisipkan elemen HTML berbahaya maupun memunculkan popup alert, serta asisten AI tetap merespons secara normal.

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/7a0b54e2-c874-42fc-bc64-68b3e04bb8bd" />
Pengujian injeksi payload img src=x onerror=alert('XSS-DOM') pada widget Chat AI sekaligus pemeriksaan tab Application → Cookies di DevTools. Payload tampil sebagai teks biasa tanpa mengeksekusi script, dan cookie sesi connect.sid terkonfirmasi memiliki atribut HttpOnly (tercentang) sehingga tidak dapat diakses melalui JavaScript (document.cookie).
