# Perumahan Subsidi Bumi Indah Lestari 2

Aplikasi web pemasaran digital untuk **Perumahan Subsidi Bumi Indah Lestari 2** di Ciampea, Bogor — lengkap dengan video kawasan, etalase tipe rumah, perbandingan dapur sebelum & sesudah peningkatan mutu, peta siteplan interaktif, simulator biaya & angsuran KPR FLPP, cek kelayakan BI Checking, integrasi WhatsApp, dan Panel Admin.

## Konfigurasi Database MySQL & phpMyAdmin (PHP)

1. Nyalakan **Apache** dan **MySQL** di XAMPP / Laragon.
2. Buka **phpMyAdmin** (`http://localhost/phpmyadmin`).
3. Klik menu **Import**, pilih file `database.sql` dari folder project ini, lalu klik **Import / Go** (database `bumi_indah_lestari_2` beserta 8 tabel dan data awal otomatis terbuat).
4. Jika username/password MySQL Anda berbeda dari default XAMPP/Laragon (`root` tanpa password), sesuaikan di file `.env` (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`) atau di `config/database.php`.
5. Buka aplikasi PHP melalui browser:
   - Halaman Publik: `index.php`
   - Panel Admin: `admin.php`

> Jika layanan MySQL sedang mati, `index.php` dan `admin.php` tetap berjalan aman menggunakan fallback `data.json` tanpa fatal error.

## Menjalankan Preview Lokal (Node.js)

**Prasyarat:** Node.js

1. Instal dependensi:
   `npm install`
2. Jalankan server preview lokal:
   `npm run dev`
3. Buka di browser:
   - Halaman Publik: `http://localhost:3000/`
   - Panel Admin: `http://localhost:3000/admin.php`

## Pengujian

- Typecheck: `npm run lint`
- PHP syntax check: `php -l index.php` & `php -l admin.php`
