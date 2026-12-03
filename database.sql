-- ============================================================================
-- Database: bumi_indah_lestari_2
-- Aplikasi Web Perumahan Subsidi Bumi Indah Lestari 2 (Siap Import phpMyAdmin)
-- Kompatibel dengan MySQL 5.7+ / 8.0+ dan MariaDB 10.2+ (XAMPP & Laragon)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `bumi_indah_lestari_2`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `bumi_indah_lestari_2`;

-- ----------------------------------------------------------------------------
-- 1. Identitas Proyek & Kontak WhatsApp
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `project_settings` (
  `id` TINYINT UNSIGNED NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `short_name` VARCHAR(150) NOT NULL,
  `tagline` VARCHAR(255) NOT NULL,
  `hero_subtitle` TEXT NOT NULL,
  `location` VARCHAR(255) NOT NULL,
  `maps_query` VARCHAR(255) NOT NULL,
  `hero_image` VARCHAR(500) NOT NULL,
  `whatsapp_number` VARCHAR(32) NOT NULL,
  `sales_name` VARCHAR(150) NOT NULL,
  `office_hours` VARCHAR(150) NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Parameter Harga, Promo & Simulasi KPR Subsidi
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `pricing_settings` (
  `id` TINYINT UNSIGNED NOT NULL,
  `booking_fee` BIGINT UNSIGNED NOT NULL DEFAULT 1850000,
  `dp_amount` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `quality_upgrade_fee` BIGINT UNSIGNED NOT NULL DEFAULT 15000000,
  `quality_upgrade_note` TEXT NOT NULL,
  `quality_upgrade_items` LONGTEXT NOT NULL,
  `installment_max_months` INT UNSIGNED NOT NULL DEFAULT 6,
  `default_installment_months` INT UNSIGNED NOT NULL DEFAULT 4,
  `subsidi_ceiling_price` BIGINT UNSIGNED NOT NULL DEFAULT 185000000,
  `kpr_interest_rate` DECIMAL(5,2) NOT NULL DEFAULT 5.00,
  `free_kpr_bank` TINYINT(1) NOT NULL DEFAULT 1,
  `free_notary` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Poin Keunggulan Utama (Bento Grid)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `benefits` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 1,
  `title` VARCHAR(255) NOT NULL,
  `detail` TEXT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_benefits_sort` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Alur Pembelian (Buyer Journey)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `buyer_journey` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 1,
  `step` VARCHAR(16) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_journey_sort` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Akses Lokasi Terdekat (Proximity)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `proximity` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 1,
  `travel_time` VARCHAR(64) NOT NULL,
  `place` VARCHAR(255) NOT NULL,
  `detail` TEXT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_proximity_sort` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Tipe Rumah & Spesifikasi Bangunan
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `house_types` (
  `id` VARCHAR(64) NOT NULL,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 1,
  `name` VARCHAR(255) NOT NULL,
  `category` VARCHAR(128) NOT NULL DEFAULT 'KPR Subsidi FLPP',
  `tagline` TEXT NOT NULL,
  `building_area` VARCHAR(64) NOT NULL DEFAULT '30 m²',
  `land_area` VARCHAR(64) NOT NULL DEFAULT '60 m²',
  `dimensions` VARCHAR(64) NOT NULL DEFAULT '6m × 10m',
  `bedrooms` TINYINT UNSIGNED NOT NULL DEFAULT 2,
  `bathrooms` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `image_url` VARCHAR(500) NOT NULL,
  `before_image_url` VARCHAR(500) NOT NULL,
  `after_image_url` VARCHAR(500) NOT NULL,
  `before_caption` TEXT NOT NULL,
  `after_caption` TEXT NOT NULL,
  `specs` LONGTEXT NOT NULL,
  `benefits` LONGTEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_house_types_sort` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. Daftar Kavling Siteplan
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `units` (
  `id` VARCHAR(64) NOT NULL,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 1,
  `block` VARCHAR(64) NOT NULL,
  `unit_number` VARCHAR(64) NOT NULL,
  `house_type_id` VARCHAR(64) NOT NULL,
  `house_type_name` VARCHAR(255) NOT NULL,
  `dimensions` VARCHAR(64) NOT NULL DEFAULT '6m × 10m',
  `position` VARCHAR(255) NOT NULL DEFAULT '',
  `status` ENUM('Available', 'Booked', 'Sold') NOT NULL DEFAULT 'Available',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_units_sort` (`sort_order`),
  KEY `idx_units_block` (`block`),
  KEY `idx_units_status` (`status`),
  KEY `idx_units_house_type` (`house_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. Akun Panel Admin
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(100) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_admin_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Data Awal (Aman di-import ulang tanpa error duplicate key)
-- ============================================================================

INSERT INTO `project_settings` (
  `id`, `name`, `short_name`, `tagline`, `hero_subtitle`, `location`,
  `maps_query`, `hero_image`, `whatsapp_number`, `sales_name`, `office_hours`
) VALUES (
  1,
  'PERUMAHAN SUBSIDI BUMI INDAH LESTARI 2',
  'Bumi Indah Lestari 2',
  'Rumah Siap Huni Minim Renovasi, 10 Menit ke Kampus IPB',
  'Rumah subsidi siap huni di Ciampea, Bogor. Dapur sudah tertutup, ada dak toren, dan tanpa uang muka (DP Rp 0).',
  'Jl. KH. Abdul Fatah, Bojong Jengkol, Cinangneng, Ciampea, Bogor',
  'Jl. KH. Abdul Fatah, Bojong Jengkol, Cinangneng, Ciampea, Bogor',
  '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg',
  '6281288994422',
  'Tim Marketing Bumi Indah Lestari 2',
  'Setiap Hari, 08.00 – 17.00 WIB'
) ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `short_name` = VALUES(`short_name`),
  `tagline` = VALUES(`tagline`),
  `hero_subtitle` = VALUES(`hero_subtitle`),
  `location` = VALUES(`location`),
  `maps_query` = VALUES(`maps_query`),
  `hero_image` = VALUES(`hero_image`),
  `whatsapp_number` = VALUES(`whatsapp_number`),
  `sales_name` = VALUES(`sales_name`),
  `office_hours` = VALUES(`office_hours`);

INSERT INTO `pricing_settings` (
  `id`, `booking_fee`, `dp_amount`, `quality_upgrade_fee`, `quality_upgrade_note`,
  `quality_upgrade_items`, `installment_max_months`, `default_installment_months`,
  `subsidi_ceiling_price`, `kpr_interest_rate`, `free_kpr_bank`, `free_notary`
) VALUES (
  1,
  1850000,
  0,
  15000000,
  'Dibayar setelah ACC bank atau sebelum Akad Kredit. Sudah termasuk tutup dapur, dak talang air, dak toren, wastafel, dan meja kompor.',
  '["Tutup Dapur (dapur sudah tertutup dan beratap rapi)","Dak talang air beton anti bocor","Dak toren air siap pasang tangki","Wastafel cuci piring stainless steel","Meja kompor keramik permanen"]',
  6,
  4,
  185000000,
  5.00,
  1,
  1
) ON DUPLICATE KEY UPDATE
  `booking_fee` = VALUES(`booking_fee`),
  `dp_amount` = VALUES(`dp_amount`),
  `quality_upgrade_fee` = VALUES(`quality_upgrade_fee`),
  `quality_upgrade_note` = VALUES(`quality_upgrade_note`),
  `quality_upgrade_items` = VALUES(`quality_upgrade_items`),
  `installment_max_months` = VALUES(`installment_max_months`),
  `default_installment_months` = VALUES(`default_installment_months`),
  `subsidi_ceiling_price` = VALUES(`subsidi_ceiling_price`),
  `kpr_interest_rate` = VALUES(`kpr_interest_rate`),
  `free_kpr_bank` = VALUES(`free_kpr_bank`),
  `free_notary` = VALUES(`free_notary`);

INSERT INTO `benefits` (`id`, `sort_order`, `title`, `detail`) VALUES
  (1, 1, 'Booking Fee Rp 1.850.000', 'Langsung pilih blok dan nomor kavling pilihan Anda sejak hari pertama booking.'),
  (2, 2, 'DP Rp 0 (Tanpa Uang Muka)', 'Lebih ringan di awal tanpa perlu menyiapkan uang muka.'),
  (3, 3, 'Gratis Biaya KPR Bank & Notaris', 'Biaya akad KPR bank dan administrasi notaris ditanggung penuh oleh pengembang.'),
  (4, 4, 'Sudah Ada Dapur, Minim Renovasi', 'Rumah diserahkan lengkap dengan dapur tertutup, meja kompor, wastafel, dak talang, dan dak toren.'),
  (5, 5, 'Angsuran FLAT Sampai Lunas', 'KPR Subsidi pemerintah dengan bunga tetap 5% per tahun, sehingga cicilan bulanan tidak naik sampai lunas.'),
  (6, 6, 'Biaya Peningkatan Mutu Bisa Dicicil', 'Total Rp 16.850.000 all-in bisa dicicil sebelum Akad Kredit hingga rumah siap huni.')
ON DUPLICATE KEY UPDATE
  `sort_order` = VALUES(`sort_order`),
  `title` = VALUES(`title`),
  `detail` = VALUES(`detail`);

INSERT INTO `buyer_journey` (`id`, `sort_order`, `step`, `title`, `description`) VALUES
  (1, 1, '01', 'Cek Awal & BI Checking', 'Kirim foto KTP melalui WhatsApp untuk pengecekan awal BI Checking (SLIK OJK), gratis tanpa komitmen biaya.'),
  (2, 2, '02', 'Persetujuan Bank (ACC)', 'Setelah berkas disetujui (ACC) oleh bank penyalur KPR Subsidi, Anda tinggal menyiapkan rincian biaya awal sesuai kesepakatan.'),
  (3, 3, '03', 'Pelunasan & Serah Terima', 'Total biaya all-in Rp 16.850.000 bisa dicicil sebelum Akad Kredit atau sampai rumah siap ditempati.')
ON DUPLICATE KEY UPDATE
  `sort_order` = VALUES(`sort_order`),
  `step` = VALUES(`step`),
  `title` = VALUES(`title`),
  `description` = VALUES(`description`);

INSERT INTO `proximity` (`id`, `sort_order`, `travel_time`, `place`, `detail`) VALUES
  (1, 1, '10 Menit', 'Kampus IPB Dramaga', 'Akses mudah melewati jalur utama Ciampea – Dramaga.'),
  (2, 2, '8 Menit', 'Pasar & Pusat Belanja Ciampea', 'Dekat pasar, minimarket, apotek, serta sekolah negeri dan swasta.'),
  (3, 3, '12 Menit', 'RS Karya Bhakti Pratiwi & RS Medika', 'Rumah sakit dan layanan kesehatan 24 jam mudah dijangkau dari perumahan.'),
  (4, 4, '15 Menit', 'Terminal Laladon & Akses Angkutan', 'Dilalui jalur angkutan umum Bogor Barat menuju Stasiun Bogor.')
ON DUPLICATE KEY UPDATE
  `sort_order` = VALUES(`sort_order`),
  `travel_time` = VALUES(`travel_time`),
  `place` = VALUES(`place`),
  `detail` = VALUES(`detail`);

INSERT INTO `house_types` (
  `id`, `sort_order`, `name`, `category`, `tagline`, `building_area`, `land_area`,
  `dimensions`, `bedrooms`, `bathrooms`, `image_url`, `before_image_url`, `after_image_url`,
  `before_caption`, `after_caption`, `specs`, `benefits`
) VALUES
  (
    'type-30-60',
    1,
    'Tipe 30/60 Subsidi Siap Huni',
    'KPR Subsidi FLPP',
    'Rumah siap huni untuk keluarga muda, sudah dilengkapi dapur tertutup, dak toren, dan tata ruang yang fungsional.',
    '30 m²',
    '60 m²',
    '6m × 10m',
    2,
    1,
    '/src/assets/images/house_type_30_60_1796268373465.jpg',
    '/src/assets/images/kitchen_before_standard_1796268374907.jpg',
    '/src/assets/images/kitchen_after_ready_1796268375041.jpg',
    'Kondisi rumah subsidi standar pada umumnya: bagian belakang masih terbuka tanpa atap dan belum ada meja kompor, sehingga biasanya butuh biaya renovasi Rp 25–35 juta lagi.',
    'Standar serah terima Bumi Indah Lestari 2: dapur sudah tertutup rapi, dilengkapi dak talang air, dak toren, wastafel stainless, dan meja kompor keramik siap pakai.',
    '["Pondasi batu kali & struktur beton bertulang","Dinding hebel/batako plester aci & cat eksterior tahan cuaca","Rangka atap baja ringan & genteng metal pasir","Lantai keramik 40×40 cm rapi seluruh ruangan","Listrik 1300 VA & sumber air sumur bor/pompa siap pakai","Kusen aluminium modern & pintu utama panel kayu solid"]',
    '["DP Rp 0 & Booking langsung pilih unit Rp 1.850.000","Gratis biaya KPR Bank dan biaya Notaris","Dapur tertutup + meja kompor + wastafel sudah termasuk","Angsuran FLAT sampai lunas mulai 1 jutaan/bulan"]'
  ),
  (
    'type-36-72',
    2,
    'Tipe 36/72 Hook & Lahan Lebih',
    'Subsidi Plus / Hook',
    'Unit sudut (hook) dengan pencahayaan dua sisi, carport luas, dan sisa tanah samping untuk taman atau pengembangan ruang.',
    '36 m²',
    '72 m²',
    '6m × 12m (Hook)',
    2,
    1,
    '/src/assets/images/house_type_36_72_1796268373990.jpg',
    '/src/assets/images/kitchen_before_standard_1796268374907.jpg',
    '/src/assets/images/kitchen_after_ready_1796268375041.jpg',
    'Unit standar tanpa paket peningkatan mutu umumnya masih menyisakan area belakang terbuka tanpa meja masak dan talang beton.',
    'Unit Hook Bumi Indah Lestari 2 sudah dilengkapi dapur tertutup, dak toren, serta sisa lahan samping untuk taman atau ruang tambahan.',
    '["Struktur beton bertulang dengan pilar batu alam fasad","Tinggi plafon ruang tamu 3,2 meter untuk sirkulasi sejuk","Dapur belakang tertutup lengkap meja kompor & wastafel","Carport paving grass-block muat 1 mobil keluarga + motor","Listrik 1300 VA & instalasi dak toren air tersedia","Akses dua muka jalan di posisi sudut kavling (Hook)"]',
    '["Sirkulasi udara dan pencahayaan alami maksimal","Area taman samping cocok untuk ruang keluarga tambahan","Tetap menikmati fasilitas bebas biaya KPR & Notaris","Booking Rp 1.850.000 langsung mengunci kavling sudut"]'
  )
ON DUPLICATE KEY UPDATE
  `sort_order` = VALUES(`sort_order`),
  `name` = VALUES(`name`),
  `category` = VALUES(`category`),
  `tagline` = VALUES(`tagline`),
  `building_area` = VALUES(`building_area`),
  `land_area` = VALUES(`land_area`),
  `dimensions` = VALUES(`dimensions`),
  `bedrooms` = VALUES(`bedrooms`),
  `bathrooms` = VALUES(`bathrooms`),
  `image_url` = VALUES(`image_url`),
  `before_image_url` = VALUES(`before_image_url`),
  `after_image_url` = VALUES(`after_image_url`),
  `before_caption` = VALUES(`before_caption`),
  `after_caption` = VALUES(`after_caption`),
  `specs` = VALUES(`specs`),
  `benefits` = VALUES(`benefits`);

INSERT INTO `units` (
  `id`, `sort_order`, `block`, `unit_number`, `house_type_id`,
  `house_type_name`, `dimensions`, `position`, `status`
) VALUES
  ('unit-a1', 1,  'Blok A', 'A-01', 'type-36-72', 'Tipe 36/72 Hook & Lahan Lebih', '6m × 12m (Hook)', 'Kavling Hook Gerbang Utama', 'Available'),
  ('unit-a2', 2,  'Blok A', 'A-02', 'type-30-60', 'Tipe 30/60 Subsidi Siap Huni', '6m × 10m',        'Hadap Timur · Jalan Utama 6m', 'Available'),
  ('unit-a3', 3,  'Blok A', 'A-03', 'type-30-60', 'Tipe 30/60 Subsidi Siap Huni', '6m × 10m',        'Hadap Timur · Dekat Taman', 'Booked'),
  ('unit-a4', 4,  'Blok A', 'A-04', 'type-30-60', 'Tipe 30/60 Subsidi Siap Huni', '6m × 10m',        'Hadap Timur · Jalan Utama 6m', 'Sold'),
  ('unit-a5', 5,  'Blok A', 'A-05', 'type-30-60', 'Tipe 30/60 Subsidi Siap Huni', '6m × 10m',        'Hadap Timur · Siap Bangun', 'Available'),
  ('unit-b1', 6,  'Blok B', 'B-01', 'type-36-72', 'Tipe 36/72 Hook & Lahan Lebih', '6m × 12m (Hook)', 'Kavling Hook Dekat Masjid', 'Booked'),
  ('unit-b2', 7,  'Blok B', 'B-02', 'type-30-60', 'Tipe 30/60 Subsidi Siap Huni', '6m × 10m',        'Hadap Utara · Area Tenang', 'Available'),
  ('unit-b3', 8,  'Blok B', 'B-03', 'type-30-60', 'Tipe 30/60 Subsidi Siap Huni', '6m × 10m',        'Hadap Utara · Area Tenang', 'Available'),
  ('unit-b4', 9,  'Blok B', 'B-04', 'type-30-60', 'Tipe 30/60 Subsidi Siap Huni', '6m × 10m',        'Hadap Utara · Siap Huni', 'Sold'),
  ('unit-b5', 10, 'Blok B', 'B-05', 'type-30-60', 'Tipe 30/60 Subsidi Siap Huni', '6m × 10m',        'Hadap Utara · Dekat Ruang Terbuka', 'Available'),
  ('unit-c1', 11, 'Blok C', 'C-01', 'type-36-72', 'Tipe 36/72 Hook & Lahan Lebih', '6m × 12m (Hook)', 'Kavling Hook View Perbukitan', 'Available'),
  ('unit-c2', 12, 'Blok C', 'C-02', 'type-30-60', 'Tipe 30/60 Subsidi Siap Huni', '6m × 10m',        'Hadap Selatan · View Hijau', 'Available'),
  ('unit-c3', 13, 'Blok C', 'C-03', 'type-30-60', 'Tipe 30/60 Subsidi Siap Huni', '6m × 10m',        'Hadap Selatan · View Hijau', 'Sold'),
  ('unit-c4', 14, 'Blok C', 'C-04', 'type-30-60', 'Tipe 30/60 Subsidi Siap Huni', '6m × 10m',        'Hadap Selatan · Dekat Pos Keamanan', 'Available'),
  ('unit-c5', 15, 'Blok C', 'C-05', 'type-30-60', 'Tipe 30/60 Subsidi Siap Huni', '6m × 10m',        'Hadap Selatan · Siap Huni', 'Booked')
ON DUPLICATE KEY UPDATE
  `sort_order` = VALUES(`sort_order`),
  `block` = VALUES(`block`),
  `unit_number` = VALUES(`unit_number`),
  `house_type_id` = VALUES(`house_type_id`),
  `house_type_name` = VALUES(`house_type_name`),
  `dimensions` = VALUES(`dimensions`),
  `position` = VALUES(`position`),
  `status` = VALUES(`status`);
