# Perumahan Subsidi Bumi Indah Lestari 2

Aplikasi web pemasaran digital untuk **Perumahan Subsidi Bumi Indah Lestari 2** di Ciampea, Bogor — lengkap dengan etalase tipe rumah, perbandingan dapur sebelum & sesudah peningkatan mutu, peta siteplan interaktif, simulator biaya & angsuran KPR FLPP, cek kelayakan BI Checking, integrasi WhatsApp, dan Panel Admin.

## Menjalankan Secara Lokal

**Prasyarat:** Node.js (atau PHP 8+ untuk hosting PHP native)

1. Instal dependensi:
   `npm install`
2. Jalankan server preview lokal:
   `npm run dev`
3. Buka di browser:
   - Halaman Publik: `http://localhost:3000/`
   - Panel Admin: `http://localhost:3000/admin.php`

## Pengujian

- Typecheck: `npm run lint`
- Unit test engine: `node --test src/utils/propertyEngine.test.ts`
