<?php
/**
 * Shared Property Repository & Helpers (MySQL PDO + JSON Fallback).
 * Digunakan bersama oleh index.php dan admin.php agar tidak ada duplikasi logika.
 */

declare(strict_types=1);

require_once dirname(__DIR__) . '/config/database.php';

/**
 * Escapes text safely for HTML output.
 */
function h($value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Formats integer rupiah amounts in standard Indonesian format (Rp 1.850.000).
 */
function formatRupiah(int $amount): string
{
    return 'Rp ' . number_format($amount, 0, ',', '.');
}

/**
 * Validates URLs to permit only safe relative asset paths or http/https URLs.
 */
function safeUrlInput(string $url): string
{
    $trimmed = trim($url);
    if ($trimmed === '') {
        return '';
    }
    if (preg_match('#^(https?://|/|uploads/|src/assets/)#i', $trimmed)) {
        return $trimmed;
    }
    // Photos uploaded from the React admin may be inline base64 (png/jpg/webp/gif only, never svg).
    if (preg_match('#^data:image/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$#i', $trimmed)) {
        return $trimmed;
    }
    return '';
}

/**
 * Escapes and validates asset URLs for HTML attributes.
 */
function safeAssetUrl(string $url): string
{
    $safe = safeUrlInput($url);
    return $safe !== '' ? h($safe) : '';
}

/**
 * Decodes a JSON array string or newline-separated string (friendly for direct phpMyAdmin edits).
 */
function decodeStringList($raw): array
{
    if (is_array($raw)) {
        return array_values(array_filter(array_map('trim', $raw), static fn($v) => $v !== ''));
    }
    $str = trim((string) $raw);
    if ($str === '') {
        return [];
    }
    $decoded = json_decode($str, true);
    if (is_array($decoded)) {
        return array_values(array_filter(array_map('trim', $decoded), static fn($v) => $v !== ''));
    }
    $lines = preg_split('/\r\n|\r|\n/', $str);
    return is_array($lines)
        ? array_values(array_filter(array_map('trim', $lines), static fn($v) => $v !== ''))
        : [];
}

/**
 * Encodes a string list cleanly to JSON for storage.
 */
function encodeStringList(array $items): string
{
    $clean = array_values(array_filter(array_map('trim', $items), static fn($v) => $v !== ''));
    $json = json_encode($clean, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    return $json !== false ? $json : '[]';
}

/**
 * Returns default seed data for Perumahan Subsidi Bumi Indah Lestari 2.
 */
function getDefaultPropertyData(): array
{
    return [
        'project' => [
            'name' => 'PERUMAHAN SUBSIDI BUMI INDAH LESTARI 2',
            'short_name' => 'Bumi Indah Lestari 2',
            'tagline' => 'Rumah Siap Huni Minim Renovasi, 10 Menit ke Kampus IPB',
            'hero_subtitle' => 'Rumah subsidi siap huni di Ciampea, Bogor. Dapur sudah tertutup, ada dak toren, dan tanpa uang muka (DP Rp 0).',
            'location' => 'Jl. KH. Abdul Fatah, Bojong Jengkol, Cinangneng, Ciampea, Bogor',
            'maps_query' => 'Jl. KH. Abdul Fatah, Bojong Jengkol, Cinangneng, Ciampea, Bogor',
            'hero_image' => '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg',
            'whatsapp_number' => '6281288994422',
            'sales_name' => 'Tim Marketing Bumi Indah Lestari 2',
            'office_hours' => 'Setiap Hari, 08.00 – 17.00 WIB',
        ],
        'pricing' => [
            'booking_fee' => 1850000,
            'dp_amount' => 0,
            'quality_upgrade_fee' => 15000000,
            'quality_upgrade_note' => 'Dibayar setelah ACC bank atau sebelum Akad Kredit. Sudah termasuk tutup dapur, dak talang air, dak toren, wastafel, dan meja kompor.',
            'quality_upgrade_items' => [
                'Tutup Dapur (dapur sudah tertutup dan beratap rapi)',
                'Dak talang air beton anti bocor',
                'Dak toren air siap pasang tangki',
                'Wastafel cuci piring stainless steel',
                'Meja kompor keramik permanen',
            ],
            'installment_max_months' => 6,
            'default_installment_months' => 4,
            'subsidi_ceiling_price' => 185000000,
            'kpr_interest_rate' => 5,
            'free_kpr_bank' => true,
            'free_notary' => true,
        ],
        'benefits' => [
            [
                'title' => 'Booking Fee Rp 1.850.000',
                'detail' => 'Langsung pilih blok dan nomor kavling pilihan Anda sejak hari pertama booking.',
            ],
            [
                'title' => 'DP Rp 0 (Tanpa Uang Muka)',
                'detail' => 'Lebih ringan di awal tanpa perlu menyiapkan uang muka.',
            ],
            [
                'title' => 'Gratis Biaya KPR Bank & Notaris',
                'detail' => 'Biaya akad KPR bank dan administrasi notaris ditanggung penuh oleh pengembang.',
            ],
            [
                'title' => 'Sudah Ada Dapur, Minim Renovasi',
                'detail' => 'Rumah diserahkan lengkap dengan dapur tertutup, meja kompor, wastafel, dak talang, dan dak toren.',
            ],
            [
                'title' => 'Angsuran FLAT Sampai Lunas',
                'detail' => 'KPR Subsidi pemerintah dengan bunga tetap 5% per tahun, sehingga cicilan bulanan tidak naik sampai lunas.',
            ],
            [
                'title' => 'Biaya Peningkatan Mutu Bisa Dicicil',
                'detail' => 'Total Rp 16.850.000 all-in bisa dicicil sebelum Akad Kredit hingga rumah siap huni.',
            ],
        ],
        'buyer_journey' => [
            [
                'step' => '01',
                'title' => 'Cek Awal & BI Checking',
                'description' => 'Kirim foto KTP melalui WhatsApp untuk pengecekan awal BI Checking (SLIK OJK), gratis tanpa komitmen biaya.',
            ],
            [
                'step' => '02',
                'title' => 'Persetujuan Bank (ACC)',
                'description' => 'Setelah berkas disetujui (ACC) oleh bank penyalur KPR Subsidi, Anda tinggal menyiapkan rincian biaya awal sesuai kesepakatan.',
            ],
            [
                'step' => '03',
                'title' => 'Pelunasan & Serah Terima',
                'description' => 'Total biaya all-in Rp 16.850.000 bisa dicicil sebelum Akad Kredit atau sampai rumah siap ditempati.',
            ],
        ],
        'proximity' => [
            [
                'time' => '10 Menit',
                'place' => 'Kampus IPB Dramaga',
                'detail' => 'Akses mudah melewati jalur utama Ciampea – Dramaga.',
            ],
            [
                'time' => '8 Menit',
                'place' => 'Pasar & Pusat Belanja Ciampea',
                'detail' => 'Dekat pasar, minimarket, apotek, serta sekolah negeri dan swasta.',
            ],
            [
                'time' => '12 Menit',
                'place' => 'RS Karya Bhakti Pratiwi & RS Medika',
                'detail' => 'Rumah sakit dan layanan kesehatan 24 jam mudah dijangkau dari perumahan.',
            ],
            [
                'time' => '15 Menit',
                'place' => 'Terminal Laladon & Akses Angkutan',
                'detail' => 'Dilalui jalur angkutan umum Bogor Barat menuju Stasiun Bogor.',
            ],
        ],
        'house_types' => [
            [
                'id' => 'type-30-60',
                'name' => 'Tipe 30/60 Subsidi Siap Huni',
                'category' => 'KPR Subsidi FLPP',
                'tagline' => 'Rumah siap huni untuk keluarga muda, sudah dilengkapi dapur tertutup, dak toren, dan tata ruang yang fungsional.',
                'building_area' => '30 m²',
                'land_area' => '60 m²',
                'dimensions' => '6m × 10m',
                'bedrooms' => 2,
                'bathrooms' => 1,
                'image_url' => '/src/assets/images/house_type_30_60_1796268373465.jpg',
                'before_image_url' => '/src/assets/images/kitchen_before_standard_1796268374907.jpg',
                'after_image_url' => '/src/assets/images/kitchen_after_ready_1796268375041.jpg',
                'before_caption' => 'Kondisi rumah subsidi standar pada umumnya: bagian belakang masih terbuka tanpa atap dan belum ada meja kompor, sehingga biasanya butuh biaya renovasi Rp 25–35 juta lagi.',
                'after_caption' => 'Standar serah terima Bumi Indah Lestari 2: dapur sudah tertutup rapi, dilengkapi dak talang air, dak toren, wastafel stainless, dan meja kompor keramik siap pakai.',
                'specs' => [
                    'Pondasi batu kali & struktur beton bertulang',
                    'Dinding hebel/batako plester aci & cat eksterior tahan cuaca',
                    'Rangka atap baja ringan & genteng metal pasir',
                    'Lantai keramik 40×40 cm rapi seluruh ruangan',
                    'Listrik 1300 VA & sumber air sumur bor/pompa siap pakai',
                    'Kusen aluminium modern & pintu utama panel kayu solid',
                ],
                'benefits' => [
                    'DP Rp 0 & Booking langsung pilih unit Rp 1.850.000',
                    'Gratis biaya KPR Bank dan biaya Notaris',
                    'Dapur tertutup + meja kompor + wastafel sudah termasuk',
                    'Angsuran FLAT sampai lunas mulai 1 jutaan/bulan',
                ],
            ],
            [
                'id' => 'type-36-72',
                'name' => 'Tipe 36/72 Hook & Lahan Lebih',
                'category' => 'Subsidi Plus / Hook',
                'tagline' => 'Unit sudut (hook) dengan pencahayaan dua sisi, carport luas, dan sisa tanah samping untuk taman atau pengembangan ruang.',
                'building_area' => '36 m²',
                'land_area' => '72 m²',
                'dimensions' => '6m × 12m (Hook)',
                'bedrooms' => 2,
                'bathrooms' => 1,
                'image_url' => '/src/assets/images/house_type_36_72_1796268373990.jpg',
                'before_image_url' => '/src/assets/images/kitchen_before_standard_1796268374907.jpg',
                'after_image_url' => '/src/assets/images/kitchen_after_ready_1796268375041.jpg',
                'before_caption' => 'Unit standar tanpa paket peningkatan mutu umumnya masih menyisakan area belakang terbuka tanpa meja masak dan talang beton.',
                'after_caption' => 'Unit Hook Bumi Indah Lestari 2 sudah dilengkapi dapur tertutup, dak toren, serta sisa lahan samping untuk taman atau ruang tambahan.',
                'specs' => [
                    'Struktur beton bertulang dengan pilar batu alam fasad',
                    'Tinggi plafon ruang tamu 3,2 meter untuk sirkulasi sejuk',
                    'Dapur belakang tertutup lengkap meja kompor & wastafel',
                    'Carport paving grass-block muat 1 mobil keluarga + motor',
                    'Listrik 1300 VA & instalasi dak toren air tersedia',
                    'Akses dua muka jalan di posisi sudut kavling (Hook)',
                ],
                'benefits' => [
                    'Sirkulasi udara dan pencahayaan alami maksimal',
                    'Area taman samping cocok untuk ruang keluarga tambahan',
                    'Tetap menikmati fasilitas bebas biaya KPR & Notaris',
                    'Booking Rp 1.850.000 langsung mengunci kavling sudut',
                ],
            ],
        ],
        'units' => [
            ['id' => 'unit-a1', 'block' => 'Blok A', 'number' => 'A-01', 'house_type_id' => 'type-36-72', 'house_type_name' => 'Tipe 36/72 Hook & Lahan Lebih', 'dimensions' => '6m × 12m (Hook)', 'position' => 'Kavling Hook Gerbang Utama', 'status' => 'Available'],
            ['id' => 'unit-a2', 'block' => 'Blok A', 'number' => 'A-02', 'house_type_id' => 'type-30-60', 'house_type_name' => 'Tipe 30/60 Subsidi Siap Huni', 'dimensions' => '6m × 10m', 'position' => 'Hadap Timur · Jalan Utama 6m', 'status' => 'Available'],
            ['id' => 'unit-a3', 'block' => 'Blok A', 'number' => 'A-03', 'house_type_id' => 'type-30-60', 'house_type_name' => 'Tipe 30/60 Subsidi Siap Huni', 'dimensions' => '6m × 10m', 'position' => 'Hadap Timur · Dekat Taman', 'status' => 'Booked'],
            ['id' => 'unit-a4', 'block' => 'Blok A', 'number' => 'A-04', 'house_type_id' => 'type-30-60', 'house_type_name' => 'Tipe 30/60 Subsidi Siap Huni', 'dimensions' => '6m × 10m', 'position' => 'Hadap Timur · Jalan Utama 6m', 'status' => 'Sold'],
            ['id' => 'unit-a5', 'block' => 'Blok A', 'number' => 'A-05', 'house_type_id' => 'type-30-60', 'house_type_name' => 'Tipe 30/60 Subsidi Siap Huni', 'dimensions' => '6m × 10m', 'position' => 'Hadap Timur · Siap Bangun', 'status' => 'Available'],
            ['id' => 'unit-b1', 'block' => 'Blok B', 'number' => 'B-01', 'house_type_id' => 'type-36-72', 'house_type_name' => 'Tipe 36/72 Hook & Lahan Lebih', 'dimensions' => '6m × 12m (Hook)', 'position' => 'Kavling Hook Dekat Masjid', 'status' => 'Booked'],
            ['id' => 'unit-b2', 'block' => 'Blok B', 'number' => 'B-02', 'house_type_id' => 'type-30-60', 'house_type_name' => 'Tipe 30/60 Subsidi Siap Huni', 'dimensions' => '6m × 10m', 'position' => 'Hadap Utara · Area Tenang', 'status' => 'Available'],
            ['id' => 'unit-b3', 'block' => 'Blok B', 'number' => 'B-03', 'house_type_id' => 'type-30-60', 'house_type_name' => 'Tipe 30/60 Subsidi Siap Huni', 'dimensions' => '6m × 10m', 'position' => 'Hadap Utara · Area Tenang', 'status' => 'Available'],
            ['id' => 'unit-b4', 'block' => 'Blok B', 'number' => 'B-04', 'house_type_id' => 'type-30-60', 'house_type_name' => 'Tipe 30/60 Subsidi Siap Huni', 'dimensions' => '6m × 10m', 'position' => 'Hadap Utara · Siap Huni', 'status' => 'Sold'],
            ['id' => 'unit-b5', 'block' => 'Blok B', 'number' => 'B-05', 'house_type_id' => 'type-30-60', 'house_type_name' => 'Tipe 30/60 Subsidi Siap Huni', 'dimensions' => '6m × 10m', 'position' => 'Hadap Utara · Dekat Ruang Terbuka', 'status' => 'Available'],
            ['id' => 'unit-c1', 'block' => 'Blok C', 'number' => 'C-01', 'house_type_id' => 'type-36-72', 'house_type_name' => 'Tipe 36/72 Hook & Lahan Lebih', 'dimensions' => '6m × 12m (Hook)', 'position' => 'Kavling Hook View Perbukitan', 'status' => 'Available'],
            ['id' => 'unit-c2', 'block' => 'Blok C', 'number' => 'C-02', 'house_type_id' => 'type-30-60', 'house_type_name' => 'Tipe 30/60 Subsidi Siap Huni', 'dimensions' => '6m × 10m', 'position' => 'Hadap Selatan · View Hijau', 'status' => 'Available'],
            ['id' => 'unit-c3', 'block' => 'Blok C', 'number' => 'C-03', 'house_type_id' => 'type-30-60', 'house_type_name' => 'Tipe 30/60 Subsidi Siap Huni', 'dimensions' => '6m × 10m', 'position' => 'Hadap Selatan · View Hijau', 'status' => 'Sold'],
            ['id' => 'unit-c4', 'block' => 'Blok C', 'number' => 'C-04', 'house_type_id' => 'type-30-60', 'house_type_name' => 'Tipe 30/60 Subsidi Siap Huni', 'dimensions' => '6m × 10m', 'position' => 'Hadap Selatan · Dekat Pos Keamanan', 'status' => 'Available'],
            ['id' => 'unit-c5', 'block' => 'Blok C', 'number' => 'C-05', 'house_type_id' => 'type-30-60', 'house_type_name' => 'Tipe 30/60 Subsidi Siap Huni', 'dimensions' => '6m × 10m', 'position' => 'Hadap Selatan · Siap Huni', 'status' => 'Booked'],
        ],
    ];
}

/**
 * Loads JSON fallback file (or creates it with default seed data).
 */
function loadJsonPropertyData(string $filePath): array
{
    $defaults = getDefaultPropertyData();
    if (!file_exists($filePath)) {
        saveJsonPropertyData($filePath, $defaults);
        return $defaults;
    }
    $raw = @file_get_contents($filePath);
    if ($raw === false) {
        return $defaults;
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        return $defaults;
    }
    return array_replace_recursive($defaults, $decoded);
}

/**
 * Saves JSON fallback file safely.
 */
function saveJsonPropertyData(string $filePath, array $data): bool
{
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        return false;
    }
    return @file_put_contents($filePath, $json, LOCK_EX) !== false;
}

/**
 * Creates missing tables and seeds initial rows from data.json / defaults if database is empty.
 */
function ensureDatabaseSchemaAndSeed(PDO $pdo, string $dataFile, string $authFile = ''): void
{
    static $initialized = false;
    if ($initialized) {
        return;
    }
    $initialized = true;

    $driver = (string) $pdo->getAttribute(PDO::ATTR_DRIVER_NAME);
    if ($driver === 'mysql') {
        $ddlStatements = [
            "CREATE TABLE IF NOT EXISTS `project_settings` (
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
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS `pricing_settings` (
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
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS `benefits` (
                `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
                `sort_order` INT UNSIGNED NOT NULL DEFAULT 1,
                `title` VARCHAR(255) NOT NULL,
                `detail` TEXT NOT NULL,
                PRIMARY KEY (`id`),
                KEY `idx_benefits_sort` (`sort_order`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS `buyer_journey` (
                `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
                `sort_order` INT UNSIGNED NOT NULL DEFAULT 1,
                `step` VARCHAR(16) NOT NULL,
                `title` VARCHAR(255) NOT NULL,
                `description` TEXT NOT NULL,
                PRIMARY KEY (`id`),
                KEY `idx_journey_sort` (`sort_order`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS `proximity` (
                `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
                `sort_order` INT UNSIGNED NOT NULL DEFAULT 1,
                `travel_time` VARCHAR(64) NOT NULL,
                `place` VARCHAR(255) NOT NULL,
                `detail` TEXT NOT NULL,
                PRIMARY KEY (`id`),
                KEY `idx_proximity_sort` (`sort_order`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS `house_types` (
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
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS `units` (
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
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS `admin_users` (
                `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
                `username` VARCHAR(100) NOT NULL,
                `password_hash` VARCHAR(255) NOT NULL,
                `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (`id`),
                UNIQUE KEY `uniq_admin_username` (`username`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
        ];

        foreach ($ddlStatements as $sql) {
            $pdo->exec($sql);
        }
    }

    $hasProject = (int) $pdo->query('SELECT COUNT(*) FROM project_settings WHERE id = 1')->fetchColumn();
    if ($hasProject === 0) {
        $seed = loadJsonPropertyData($dataFile);
        seedDatabaseFromArray($pdo, $seed);
    }

    if ($authFile !== '' && is_file($authFile)) {
        $hasAdmin = (int) $pdo->query('SELECT COUNT(*) FROM admin_users')->fetchColumn();
        if ($hasAdmin === 0) {
            $rawAuth = @file_get_contents($authFile);
            $parsedAuth = $rawAuth !== false ? json_decode($rawAuth, true) : null;
            if (is_array($parsedAuth) && !empty($parsedAuth['username']) && !empty($parsedAuth['password_hash'])) {
                $stmt = $pdo->prepare('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)');
                $stmt->execute([(string) $parsedAuth['username'], (string) $parsedAuth['password_hash']]);
            }
        }
    }
}

/**
 * Seeds all property tables inside a single atomic transaction.
 */
function seedDatabaseFromArray(PDO $pdo, array $seed): void
{
    $defaults = getDefaultPropertyData();
    $project = array_merge($defaults['project'], $seed['project'] ?? []);
    $pricing = array_merge($defaults['pricing'], $seed['pricing'] ?? []);
    $benefits = $seed['benefits'] ?? $defaults['benefits'];
    $journey = $seed['buyer_journey'] ?? $defaults['buyer_journey'];
    $proximity = $seed['proximity'] ?? $defaults['proximity'];
    $houseTypes = $seed['house_types'] ?? $defaults['house_types'];
    $units = $seed['units'] ?? $defaults['units'];

    $pdo->beginTransaction();
    try {
        $pdo->prepare(
            'INSERT INTO project_settings (id, name, short_name, tagline, hero_subtitle, location, maps_query, hero_image, whatsapp_number, sales_name, office_hours)
             VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )->execute([
            (string) $project['name'],
            (string) $project['short_name'],
            (string) $project['tagline'],
            (string) $project['hero_subtitle'],
            (string) $project['location'],
            (string) ($project['maps_query'] ?? $project['location']),
            (string) $project['hero_image'],
            (string) $project['whatsapp_number'],
            (string) $project['sales_name'],
            (string) $project['office_hours'],
        ]);

        $pdo->prepare(
            'INSERT INTO pricing_settings (id, booking_fee, dp_amount, quality_upgrade_fee, quality_upgrade_note, quality_upgrade_items, installment_max_months, default_installment_months, subsidi_ceiling_price, kpr_interest_rate, free_kpr_bank, free_notary)
             VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )->execute([
            (int) $pricing['booking_fee'],
            (int) $pricing['dp_amount'],
            (int) $pricing['quality_upgrade_fee'],
            (string) $pricing['quality_upgrade_note'],
            encodeStringList($pricing['quality_upgrade_items'] ?? []),
            (int) $pricing['installment_max_months'],
            (int) $pricing['default_installment_months'],
            (int) $pricing['subsidi_ceiling_price'],
            (float) $pricing['kpr_interest_rate'],
            !empty($pricing['free_kpr_bank']) ? 1 : 0,
            !empty($pricing['free_notary']) ? 1 : 0,
        ]);

        if ((int) $pdo->query('SELECT COUNT(*) FROM benefits')->fetchColumn() === 0) {
            $bStmt = $pdo->prepare('INSERT INTO benefits (sort_order, title, detail) VALUES (?, ?, ?)');
            foreach ($benefits as $i => $b) {
                $bStmt->execute([$i + 1, (string) ($b['title'] ?? ''), (string) ($b['detail'] ?? '')]);
            }
        }

        if ((int) $pdo->query('SELECT COUNT(*) FROM buyer_journey')->fetchColumn() === 0) {
            $jStmt = $pdo->prepare('INSERT INTO buyer_journey (sort_order, step, title, description) VALUES (?, ?, ?, ?)');
            foreach ($journey as $i => $j) {
                $jStmt->execute([$i + 1, (string) ($j['step'] ?? ''), (string) ($j['title'] ?? ''), (string) ($j['description'] ?? '')]);
            }
        }

        if ((int) $pdo->query('SELECT COUNT(*) FROM proximity')->fetchColumn() === 0) {
            $pStmt = $pdo->prepare('INSERT INTO proximity (sort_order, travel_time, place, detail) VALUES (?, ?, ?, ?)');
            foreach ($proximity as $i => $p) {
                $pStmt->execute([$i + 1, (string) ($p['time'] ?? ''), (string) ($p['place'] ?? ''), (string) ($p['detail'] ?? '')]);
            }
        }

        if ((int) $pdo->query('SELECT COUNT(*) FROM house_types')->fetchColumn() === 0) {
            $hStmt = $pdo->prepare(
                'INSERT INTO house_types (id, sort_order, name, category, tagline, building_area, land_area, dimensions, bedrooms, bathrooms, image_url, before_image_url, after_image_url, before_caption, after_caption, specs, benefits)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            foreach ($houseTypes as $i => $ht) {
                $hStmt->execute([
                    (string) $ht['id'],
                    $i + 1,
                    (string) ($ht['name'] ?? ''),
                    (string) ($ht['category'] ?? 'KPR Subsidi FLPP'),
                    (string) ($ht['tagline'] ?? ''),
                    (string) ($ht['building_area'] ?? '30 m²'),
                    (string) ($ht['land_area'] ?? '60 m²'),
                    (string) ($ht['dimensions'] ?? '6m × 10m'),
                    (int) ($ht['bedrooms'] ?? 2),
                    (int) ($ht['bathrooms'] ?? 1),
                    (string) ($ht['image_url'] ?? ''),
                    (string) ($ht['before_image_url'] ?? ''),
                    (string) ($ht['after_image_url'] ?? ''),
                    (string) ($ht['before_caption'] ?? ''),
                    (string) ($ht['after_caption'] ?? ''),
                    encodeStringList($ht['specs'] ?? []),
                    encodeStringList($ht['benefits'] ?? []),
                ]);
            }
        }

        if ((int) $pdo->query('SELECT COUNT(*) FROM units')->fetchColumn() === 0) {
            $uStmt = $pdo->prepare(
                'INSERT INTO units (id, sort_order, block, unit_number, house_type_id, house_type_name, dimensions, position, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            foreach ($units as $i => $u) {
                $st = in_array($u['status'] ?? 'Available', ['Available', 'Booked', 'Sold'], true)
                    ? (string) $u['status']
                    : 'Available';
                $uStmt->execute([
                    (string) $u['id'],
                    $i + 1,
                    (string) ($u['block'] ?? 'Blok A'),
                    (string) ($u['number'] ?? ''),
                    (string) ($u['house_type_id'] ?? ''),
                    (string) ($u['house_type_name'] ?? ''),
                    (string) ($u['dimensions'] ?? '6m × 10m'),
                    (string) ($u['position'] ?? ''),
                    $st,
                ]);
            }
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

/**
 * Fetches full property dataset directly from a PDO connection.
 */
function fetchPropertyDataFromPdo(PDO $pdo): array
{
    $defaults = getDefaultPropertyData();

    $projRow = $pdo->query('SELECT name, short_name, tagline, hero_subtitle, location, maps_query, hero_image, whatsapp_number, sales_name, office_hours FROM project_settings WHERE id = 1 LIMIT 1')->fetch();
    $project = is_array($projRow) ? array_merge($defaults['project'], $projRow) : $defaults['project'];

    $priceRow = $pdo->query('SELECT booking_fee, dp_amount, quality_upgrade_fee, quality_upgrade_note, quality_upgrade_items, installment_max_months, default_installment_months, subsidi_ceiling_price, kpr_interest_rate, free_kpr_bank, free_notary FROM pricing_settings WHERE id = 1 LIMIT 1')->fetch();
    if (is_array($priceRow)) {
        $rate = (float) $priceRow['kpr_interest_rate'];
        $pricing = [
            'booking_fee' => (int) $priceRow['booking_fee'],
            'dp_amount' => (int) $priceRow['dp_amount'],
            'quality_upgrade_fee' => (int) $priceRow['quality_upgrade_fee'],
            'quality_upgrade_note' => (string) $priceRow['quality_upgrade_note'],
            'quality_upgrade_items' => decodeStringList($priceRow['quality_upgrade_items']),
            'installment_max_months' => max(1, (int) $priceRow['installment_max_months']),
            'default_installment_months' => max(1, (int) $priceRow['default_installment_months']),
            'subsidi_ceiling_price' => (int) $priceRow['subsidi_ceiling_price'],
            'kpr_interest_rate' => fmod($rate, 1.0) === 0.0 ? (int) $rate : $rate,
            'free_kpr_bank' => ((int) $priceRow['free_kpr_bank']) === 1,
            'free_notary' => ((int) $priceRow['free_notary']) === 1,
        ];
    } else {
        $pricing = $defaults['pricing'];
    }

    $benefits = $pdo->query('SELECT title, detail FROM benefits ORDER BY sort_order ASC, id ASC')->fetchAll();
    $journey = $pdo->query('SELECT step, title, description FROM buyer_journey ORDER BY sort_order ASC, id ASC')->fetchAll();

    $proxRows = $pdo->query('SELECT travel_time, place, detail FROM proximity ORDER BY sort_order ASC, id ASC')->fetchAll();
    $proximity = array_map(
        static fn(array $r): array => [
            'time' => (string) $r['travel_time'],
            'place' => (string) $r['place'],
            'detail' => (string) $r['detail'],
        ],
        $proxRows
    );

    $htRows = $pdo->query('SELECT id, name, category, tagline, building_area, land_area, dimensions, bedrooms, bathrooms, image_url, before_image_url, after_image_url, before_caption, after_caption, specs, benefits FROM house_types ORDER BY sort_order ASC, id ASC')->fetchAll();
    $houseTypes = array_map(
        static fn(array $r): array => [
            'id' => (string) $r['id'],
            'name' => (string) $r['name'],
            'category' => (string) $r['category'],
            'tagline' => (string) $r['tagline'],
            'building_area' => (string) $r['building_area'],
            'land_area' => (string) $r['land_area'],
            'dimensions' => (string) $r['dimensions'],
            'bedrooms' => (int) $r['bedrooms'],
            'bathrooms' => (int) $r['bathrooms'],
            'image_url' => (string) $r['image_url'],
            'before_image_url' => (string) $r['before_image_url'],
            'after_image_url' => (string) $r['after_image_url'],
            'before_caption' => (string) $r['before_caption'],
            'after_caption' => (string) $r['after_caption'],
            'specs' => decodeStringList($r['specs']),
            'benefits' => decodeStringList($r['benefits']),
        ],
        $htRows
    );

    $unitRows = $pdo->query('SELECT id, block, unit_number, house_type_id, house_type_name, dimensions, position, status FROM units ORDER BY sort_order ASC, block ASC, unit_number ASC')->fetchAll();
    $units = array_map(
        static fn(array $r): array => [
            'id' => (string) $r['id'],
            'block' => (string) $r['block'],
            'number' => (string) $r['unit_number'],
            'house_type_id' => (string) $r['house_type_id'],
            'house_type_name' => (string) $r['house_type_name'],
            'dimensions' => (string) $r['dimensions'],
            'position' => (string) $r['position'],
            'status' => (string) $r['status'],
        ],
        $unitRows
    );

    return [
        'project' => $project,
        'pricing' => $pricing,
        'benefits' => $benefits,
        'buyer_journey' => $journey,
        'proximity' => $proximity,
        'house_types' => $houseTypes,
        'units' => $units,
    ];
}

/**
 * Loads property data from MySQL first, falling back seamlessly to data.json if MySQL is offline.
 */
function loadPropertyData(
    string $dataFile,
    string $authFile = '',
    ?string &$storageMode = null,
    ?string &$dbError = null
): array {
    $pdo = getDbConnection($dbError);
    if ($pdo instanceof PDO) {
        try {
            ensureDatabaseSchemaAndSeed($pdo, $dataFile, $authFile);
            $storageMode = 'mysql';
            return fetchPropertyDataFromPdo($pdo);
        } catch (Throwable $e) {
            $dbError = $e->getMessage();
        }
    }

    $storageMode = 'json_fallback';
    return loadJsonPropertyData($dataFile);
}

/**
 * Syncs data.json best-effort whenever MySQL data is modified via admin.php.
 */
function mirrorPdoToJson(PDO $pdo, string $dataFile): void
{
    try {
        $snapshot = fetchPropertyDataFromPdo($pdo);
        saveJsonPropertyData($dataFile, $snapshot);
    } catch (Throwable $e) {
        // Non-fatal: MySQL remains source of truth
    }
}

/**
 * Inserts or updates a house type in MySQL (or JSON fallback) and keeps unit house_type_name synced.
 */
function saveHouseTypeRecord(string $dataFile, string $authFile, array $record, ?PDO $overridePdo = null): void
{
    $pdo = $overridePdo ?? getDbConnection($dbErr);
    if ($pdo instanceof PDO) {
        if ($overridePdo === null) {
            ensureDatabaseSchemaAndSeed($pdo, $dataFile, $authFile);
        }
        $pdo->beginTransaction();
        try {
            $checkStmt = $pdo->prepare('SELECT COUNT(*) FROM house_types WHERE id = ?');
            $checkStmt->execute([$record['id']]);
            $exists = (int) $checkStmt->fetchColumn();

            if ($exists > 0) {
                $stmt = $pdo->prepare(
                    'UPDATE house_types
                     SET name = ?, category = ?, tagline = ?, building_area = ?, land_area = ?, dimensions = ?,
                         bedrooms = ?, bathrooms = ?, image_url = ?, before_image_url = ?, after_image_url = ?,
                         before_caption = ?, after_caption = ?, specs = ?, benefits = ?
                     WHERE id = ?'
                );
                $stmt->execute([
                    $record['name'],
                    $record['category'],
                    $record['tagline'],
                    $record['building_area'],
                    $record['land_area'],
                    $record['dimensions'],
                    (int) $record['bedrooms'],
                    (int) $record['bathrooms'],
                    $record['image_url'],
                    $record['before_image_url'],
                    $record['after_image_url'],
                    $record['before_caption'],
                    $record['after_caption'],
                    encodeStringList($record['specs'] ?? []),
                    encodeStringList($record['benefits'] ?? []),
                    $record['id'],
                ]);
                $pdo->prepare('UPDATE units SET house_type_name = ? WHERE house_type_id = ?')
                    ->execute([$record['name'], $record['id']]);
            } else {
                $nextOrder = (int) $pdo->query('SELECT COALESCE(MAX(sort_order), 0) + 1 FROM house_types')->fetchColumn();
                $stmt = $pdo->prepare(
                    'INSERT INTO house_types (id, sort_order, name, category, tagline, building_area, land_area, dimensions, bedrooms, bathrooms, image_url, before_image_url, after_image_url, before_caption, after_caption, specs, benefits)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
                );
                $stmt->execute([
                    $record['id'],
                    $nextOrder,
                    $record['name'],
                    $record['category'],
                    $record['tagline'],
                    $record['building_area'],
                    $record['land_area'],
                    $record['dimensions'],
                    (int) $record['bedrooms'],
                    (int) $record['bathrooms'],
                    $record['image_url'],
                    $record['before_image_url'],
                    $record['after_image_url'],
                    $record['before_caption'],
                    $record['after_caption'],
                    encodeStringList($record['specs'] ?? []),
                    encodeStringList($record['benefits'] ?? []),
                ]);
            }
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }
        if ($overridePdo === null) {
            mirrorPdoToJson($pdo, $dataFile);
        }
        return;
    }

    $data = loadJsonPropertyData($dataFile);
    $found = false;
    foreach ($data['house_types'] as $idx => $ht) {
        if (($ht['id'] ?? '') === $record['id']) {
            $data['house_types'][$idx] = $record;
            $found = true;
            break;
        }
    }
    if (!$found) {
        $data['house_types'][] = $record;
    }
    foreach ($data['units'] as &$u) {
        if (($u['house_type_id'] ?? '') === $record['id']) {
            $u['house_type_name'] = $record['name'];
        }
    }
    unset($u);
    saveJsonPropertyData($dataFile, $data);
}

/**
 * Deletes a house type while enforcing at least 1 active house type.
 */
function deleteHouseTypeRecord(string $dataFile, string $authFile, string $houseId, ?PDO $overridePdo = null): void
{
    $pdo = $overridePdo ?? getDbConnection($dbErr);
    if ($pdo instanceof PDO) {
        if ($overridePdo === null) {
            ensureDatabaseSchemaAndSeed($pdo, $dataFile, $authFile);
        }
        $count = (int) $pdo->query('SELECT COUNT(*) FROM house_types')->fetchColumn();
        if ($count <= 1) {
            throw new RuntimeException('Minimal harus tersisa 1 tipe rumah aktif.');
        }
        $pdo->prepare('DELETE FROM house_types WHERE id = ?')->execute([$houseId]);
        if ($overridePdo === null) {
            mirrorPdoToJson($pdo, $dataFile);
        }
        return;
    }

    $data = loadJsonPropertyData($dataFile);
    if (count($data['house_types']) <= 1) {
        throw new RuntimeException('Minimal harus tersisa 1 tipe rumah aktif.');
    }
    $data['house_types'] = array_values(array_filter(
        $data['house_types'],
        static fn($ht) => ($ht['id'] ?? '') !== $houseId
    ));
    saveJsonPropertyData($dataFile, $data);
}

/**
 * Inserts or updates a siteplan unit.
 */
function saveUnitRecord(string $dataFile, string $authFile, array $record, ?PDO $overridePdo = null): void
{
    $pdo = $overridePdo ?? getDbConnection($dbErr);
    if ($pdo instanceof PDO) {
        if ($overridePdo === null) {
            ensureDatabaseSchemaAndSeed($pdo, $dataFile, $authFile);
        }
        $checkStmt = $pdo->prepare('SELECT COUNT(*) FROM units WHERE id = ?');
        $checkStmt->execute([$record['id']]);
        $exists = (int) $checkStmt->fetchColumn() > 0;

        if ($exists) {
            $stmt = $pdo->prepare(
                'UPDATE units
                 SET block = ?, unit_number = ?, house_type_id = ?, house_type_name = ?, dimensions = ?, position = ?, status = ?
                 WHERE id = ?'
            );
            $stmt->execute([
                $record['block'],
                $record['number'],
                $record['house_type_id'],
                $record['house_type_name'],
                $record['dimensions'],
                $record['position'],
                $record['status'],
                $record['id'],
            ]);
        } else {
            $nextOrder = (int) $pdo->query('SELECT COALESCE(MAX(sort_order), 0) + 1 FROM units')->fetchColumn();
            $stmt = $pdo->prepare(
                'INSERT INTO units (id, sort_order, block, unit_number, house_type_id, house_type_name, dimensions, position, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $record['id'],
                $nextOrder,
                $record['block'],
                $record['number'],
                $record['house_type_id'],
                $record['house_type_name'],
                $record['dimensions'],
                $record['position'],
                $record['status'],
            ]);
        }
        if ($overridePdo === null) {
            mirrorPdoToJson($pdo, $dataFile);
        }
        return;
    }

    $data = loadJsonPropertyData($dataFile);
    $found = false;
    foreach ($data['units'] as $idx => $u) {
        if (($u['id'] ?? '') === $record['id']) {
            $data['units'][$idx] = $record;
            $found = true;
            break;
        }
    }
    if (!$found) {
        $data['units'][] = $record;
    }
    saveJsonPropertyData($dataFile, $data);
}

/**
 * Updates a unit's availability status and returns the unit number if found.
 */
function updateUnitStatusRecord(string $dataFile, string $authFile, string $unitId, string $status, ?PDO $overridePdo = null): ?string
{
    $pdo = $overridePdo ?? getDbConnection($dbErr);
    if ($pdo instanceof PDO) {
        if ($overridePdo === null) {
            ensureDatabaseSchemaAndSeed($pdo, $dataFile, $authFile);
        }
        $sel = $pdo->prepare('SELECT unit_number FROM units WHERE id = ? LIMIT 1');
        $sel->execute([$unitId]);
        $num = $sel->fetchColumn();
        if ($num === false) {
            return null;
        }
        $pdo->prepare('UPDATE units SET status = ? WHERE id = ?')->execute([$status, $unitId]);
        if ($overridePdo === null) {
            mirrorPdoToJson($pdo, $dataFile);
        }
        return (string) $num;
    }

    $data = loadJsonPropertyData($dataFile);
    $unitNumber = null;
    foreach ($data['units'] as &$u) {
        if (($u['id'] ?? '') === $unitId) {
            $u['status'] = $status;
            $unitNumber = (string) ($u['number'] ?? '');
            break;
        }
    }
    unset($u);
    saveJsonPropertyData($dataFile, $data);
    return $unitNumber;
}

/**
 * Deletes a siteplan unit.
 */
function deleteUnitRecord(string $dataFile, string $authFile, string $unitId, ?PDO $overridePdo = null): void
{
    $pdo = $overridePdo ?? getDbConnection($dbErr);
    if ($pdo instanceof PDO) {
        if ($overridePdo === null) {
            ensureDatabaseSchemaAndSeed($pdo, $dataFile, $authFile);
        }
        $pdo->prepare('DELETE FROM units WHERE id = ?')->execute([$unitId]);
        if ($overridePdo === null) {
            mirrorPdoToJson($pdo, $dataFile);
        }
        return;
    }

    $data = loadJsonPropertyData($dataFile);
    $data['units'] = array_values(array_filter(
        $data['units'],
        static fn($u) => ($u['id'] ?? '') !== $unitId
    ));
    saveJsonPropertyData($dataFile, $data);
}

/**
 * Updates project identity and pricing/KPR simulation settings.
 */
function saveProjectAndPricingSettings(
    string $dataFile,
    string $authFile,
    array $project,
    array $pricing,
    ?PDO $overridePdo = null
): void {
    $pdo = $overridePdo ?? getDbConnection($dbErr);
    if ($pdo instanceof PDO) {
        if ($overridePdo === null) {
            ensureDatabaseSchemaAndSeed($pdo, $dataFile, $authFile);
        }
        $pdo->beginTransaction();
        try {
            $pdo->prepare(
                'UPDATE project_settings
                 SET name = ?, short_name = ?, tagline = ?, hero_subtitle = ?, location = ?, maps_query = ?,
                     whatsapp_number = ?, sales_name = ?, office_hours = ?
                 WHERE id = 1'
            )->execute([
                (string) $project['name'],
                (string) $project['short_name'],
                (string) $project['tagline'],
                (string) $project['hero_subtitle'],
                (string) $project['location'],
                (string) ($project['maps_query'] ?? $project['location']),
                (string) $project['whatsapp_number'],
                (string) $project['sales_name'],
                (string) $project['office_hours'],
            ]);

            $pdo->prepare(
                'UPDATE pricing_settings
                 SET booking_fee = ?, dp_amount = ?, quality_upgrade_fee = ?, quality_upgrade_note = ?,
                     quality_upgrade_items = ?, installment_max_months = ?, subsidi_ceiling_price = ?, kpr_interest_rate = ?
                 WHERE id = 1'
            )->execute([
                (int) $pricing['booking_fee'],
                (int) $pricing['dp_amount'],
                (int) $pricing['quality_upgrade_fee'],
                (string) $pricing['quality_upgrade_note'],
                encodeStringList($pricing['quality_upgrade_items'] ?? []),
                (int) $pricing['installment_max_months'],
                (int) $pricing['subsidi_ceiling_price'],
                (float) $pricing['kpr_interest_rate'],
            ]);

            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }
        if ($overridePdo === null) {
            mirrorPdoToJson($pdo, $dataFile);
        }
        return;
    }

    $data = loadJsonPropertyData($dataFile);
    $data['project'] = $project;
    $data['pricing'] = $pricing;
    saveJsonPropertyData($dataFile, $data);
}

/**
 * Checks whether at least one admin user exists in MySQL or .admin_auth.json.
 */
function hasSavedAdminAccount(string $dataFile, string $authFile, ?PDO $overridePdo = null): bool
{
    $pdo = $overridePdo ?? getDbConnection($dbErr);
    if ($pdo instanceof PDO) {
        if ($overridePdo === null) {
            ensureDatabaseSchemaAndSeed($pdo, $dataFile, $authFile);
        }
        if ((int) $pdo->query('SELECT COUNT(*) FROM admin_users')->fetchColumn() > 0) {
            return true;
        }
    }

    if ($authFile !== '' && is_file($authFile)) {
        $raw = @file_get_contents($authFile);
        $parsed = $raw !== false ? json_decode($raw, true) : null;
        return is_array($parsed) && !empty($parsed['username']) && !empty($parsed['password_hash']);
    }

    return false;
}

/**
 * Finds an admin user record by username from MySQL or .admin_auth.json fallback.
 */
function findAdminUserByUsername(string $dataFile, string $authFile, string $username, ?PDO $overridePdo = null): ?array
{
    $pdo = $overridePdo ?? getDbConnection($dbErr);
    if ($pdo instanceof PDO) {
        if ($overridePdo === null) {
            ensureDatabaseSchemaAndSeed($pdo, $dataFile, $authFile);
        }
        $stmt = $pdo->prepare('SELECT username, password_hash FROM admin_users WHERE username = ? LIMIT 1');
        $stmt->execute([$username]);
        $row = $stmt->fetch();
        if (is_array($row) && !empty($row['password_hash'])) {
            return $row;
        }
    }

    if ($authFile !== '' && is_file($authFile)) {
        $raw = @file_get_contents($authFile);
        $parsed = $raw !== false ? json_decode($raw, true) : null;
        if (
            is_array($parsed)
            && !empty($parsed['username'])
            && !empty($parsed['password_hash'])
            && hash_equals((string) $parsed['username'], $username)
        ) {
            return $parsed;
        }
    }

    return null;
}

/**
 * Creates a new admin user in MySQL (and mirrors to .admin_auth.json).
 */
function createAdminUserRecord(
    string $dataFile,
    string $authFile,
    string $username,
    string $passwordHash,
    ?PDO $overridePdo = null
): bool {
    $saved = false;
    $pdo = $overridePdo ?? getDbConnection($dbErr);
    if ($pdo instanceof PDO) {
        if ($overridePdo === null) {
            ensureDatabaseSchemaAndSeed($pdo, $dataFile, $authFile);
        }
        $stmt = $pdo->prepare('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)');
        $saved = $stmt->execute([$username, $passwordHash]);
    }

    if ($authFile !== '') {
        $record = [
            'username' => $username,
            'password_hash' => $passwordHash,
            'created_at' => date('c'),
        ];
        $jsonWritten = @file_put_contents($authFile, json_encode($record, JSON_PRETTY_PRINT), LOCK_EX) !== false;
        $saved = $saved || $jsonWritten;
    }

    return $saved;
}
