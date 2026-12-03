<?php
/**
 * Perumahan Subsidi Bumi Indah Lestari 2 — Public Digital Marketing Application
 * Pure Native PHP + HTML5 + CSS3 + Vanilla JavaScript (Zero external dependencies)
 * Automatically initializes data.json with flagship seed content on first run.
 */

declare(strict_types=1);

$dataFile = __DIR__ . '/data.json';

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
 * Loads data.json, auto-creating it with default seed data if missing or invalid.
 */
function loadPropertyData(string $filePath): array
{
    $defaults = getDefaultPropertyData();
    if (!file_exists($filePath)) {
        @file_put_contents(
            $filePath,
            json_encode($defaults, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            LOCK_EX
        );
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
 * Validates URLs to permit only safe relative paths or http/https URLs.
 */
function safeAssetUrl(string $url): string
{
    $trimmed = trim($url);
    if ($trimmed === '') {
        return '';
    }
    if (preg_match('#^(https?://|/|uploads/|src/assets/)#i', $trimmed)) {
        return h($trimmed);
    }
    return '';
}

$data = loadPropertyData($dataFile);
$project = $data['project'];
$pricing = $data['pricing'];
$benefits = $data['benefits'] ?? [];
$journey = $data['buyer_journey'] ?? [];
$proximity = $data['proximity'] ?? [];
$houseTypes = $data['house_types'] ?? [];
$units = $data['units'] ?? [];

$bookingFee = (int) ($pricing['booking_fee'] ?? 1850000);
$dpAmount = (int) ($pricing['dp_amount'] ?? 0);
$upgradeFee = (int) ($pricing['quality_upgrade_fee'] ?? 15000000);
$totalAllIn = $bookingFee + $dpAmount + $upgradeFee;
$maxMonths = max(1, (int) ($pricing['installment_max_months'] ?? 6));
$defaultMonths = min($maxMonths, max(1, (int) ($pricing['default_installment_months'] ?? 4)));

$availableCount = 0;
$bookedCount = 0;
$soldCount = 0;
$blocks = [];
foreach ($units as $u) {
    $st = $u['status'] ?? 'Available';
    if ($st === 'Available') {
        $availableCount++;
    } elseif ($st === 'Booked') {
        $bookedCount++;
    } else {
        $soldCount++;
    }
    $blk = $u['block'] ?? 'Blok A';
    if (!in_array($blk, $blocks, true)) {
        $blocks[] = $blk;
    }
}

$primaryHouse = $houseTypes[0] ?? null;
$waClean = preg_replace('/[^0-9]/', '', (string) ($project['whatsapp_number'] ?? '6281288994422'));
$defaultWaText = rawurlencode(
    "Halo {$project['sales_name']}, saya tertarik dengan {$project['name']}. Mohon informasi ketersediaan unit dan proses BI Checking."
);
$defaultWaUrl = "https://wa.me/{$waClean}?text={$defaultWaText}";
$mapsQueryEnc = rawurlencode((string) ($project['maps_query'] ?? $project['location']));

$safeClientJson = json_encode(
    $data,
    JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
);
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= h($project['name']) ?> | <?= h($project['tagline']) ?></title>
  <meta name="description" content="<?= h($project['hero_subtitle']) ?>">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
  <script>document.documentElement.classList.add('js-ready');</script>
</head>
<body class="public-body" data-page="public">
  <a class="skip-link" href="#main-content">Langsung ke konten utama</a>

  <!-- Top Navigation Bar (Strict 3-Zone Contract) -->
  <header class="site-header" id="site-header">
    <div class="container header-inner">
      <a href="#beranda" class="brand-wordmark"><?= h($project['short_name']) ?></a>

      <nav class="primary-nav" aria-label="Navigasi utama">
        <a href="#video" class="nav-link">Video</a>
        <a href="#tipe-rumah" class="nav-link">Tipe Rumah</a>
        <a href="#siteplan" class="nav-link">Siteplan</a>
        <a href="#simulasi" class="nav-link">Simulasi Biaya</a>
        <a href="#cek-kpr" class="nav-link">Cek KPR</a>
        <a href="#lokasi" class="nav-link">Lokasi</a>
      </nav>

      <div class="header-action">
        <a href="<?= h($defaultWaUrl) ?>" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" id="header-wa-btn">
          Hubungi Marketing
        </a>
        <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-nav" aria-label="Buka menu navigasi">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>

    <nav class="mobile-nav" id="mobile-nav" aria-label="Navigasi seluler" hidden>
      <div class="container mobile-nav-inner">
        <a href="#video" class="mobile-nav-link">Video Kawasan</a>
        <a href="#tipe-rumah" class="mobile-nav-link">Tipe Rumah</a>
        <a href="#siteplan" class="mobile-nav-link">Siteplan &amp; Unit</a>
        <a href="#simulasi" class="mobile-nav-link">Simulasi Biaya</a>
        <a href="#cek-kpr" class="mobile-nav-link">Cek Kelayakan KPR</a>
        <a href="#lokasi" class="mobile-nav-link">Lokasi 10 Menit IPB</a>
        <a href="<?= h($defaultWaUrl) ?>" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Hubungi Marketing via WhatsApp</a>
      </div>
    </nav>
  </header>

  <main id="main-content">
    <!-- 1. Architectural Hero Overview & Key Fact Strip -->
    <section class="overview-section" id="beranda" aria-label="Beranda <?= h($project['name']) ?>">
      <div class="container">
        <div class="hero-grid">
          <div class="hero-copy">
            <p class="eyebrow-meta">
              <span>Ciampea, Bogor</span>
              <span aria-hidden="true">·</span>
              <span>10 Menit ke Kampus IPB</span>
              <span aria-hidden="true">·</span>
              <span>KPR Subsidi FLPP</span>
            </p>
            <h1 class="hero-title"><?= h($project['name']) ?></h1>
            <p class="hero-tagline"><?= h($project['tagline']) ?></p>
            <p class="hero-desc"><?= h($project['hero_subtitle']) ?></p>
            <p class="hero-address"><?= h($project['location']) ?></p>

            <div class="hero-actions">
              <a href="#siteplan" class="btn btn-primary btn-lg">Pilih Unit &amp; Booking</a>
              <a href="#simulasi" class="btn btn-ghost btn-lg">Hitung Simulasi Biaya</a>
            </div>
          </div>

          <div class="hero-media">
            <div class="media-frame hero-image-frame">
              <img
                src="<?= safeAssetUrl((string) $project['hero_image']) ?>"
                alt="Kawasan hunian modern <?= h($project['name']) ?> di Ciampea, Bogor"
                referrerpolicy="no-referrer"
                loading="eager"
                class="cover-img"
                data-fallback-title="<?= h($project['short_name']) ?>"
              >
              <div class="media-caption-bar">
                <span>Kawasan Hunian Asri Ciampea</span>
                <span aria-hidden="true">·</span>
                <span><?= $availableCount ?> Unit Tersedia Saat Ini</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Full-Width 4-Column Key Fact Strip -->
        <div class="kpi-strip" aria-label="Ringkasan penawaran utama">
          <div class="kpi-cell">
            <span class="kpi-label">Booking Fee</span>
            <strong class="kpi-value tabular-nums"><?= formatRupiah($bookingFee) ?></strong>
            <span class="kpi-note">Langsung pilih blok &amp; nomor unit</span>
          </div>
          <div class="kpi-cell">
            <span class="kpi-label">Uang Muka (DP)</span>
            <strong class="kpi-value tabular-nums"><?= formatRupiah($dpAmount) ?></strong>
            <span class="kpi-note">Tanpa uang muka, gratis KPR &amp; Notaris</span>
          </div>
          <div class="kpi-cell">
            <span class="kpi-label">Total All-In Siap Huni</span>
            <strong class="kpi-value tabular-nums"><?= formatRupiah($totalAllIn) ?></strong>
            <span class="kpi-note">Sudah termasuk dapur tertutup, bisa dicicil</span>
          </div>
          <div class="kpi-cell">
            <span class="kpi-label">Akses Strategis</span>
            <strong class="kpi-value">10 Menit IPB</strong>
            <span class="kpi-note">Angsuran FLAT sampai lunas</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 1B. Dedicated Looping Video Section -->
    <section class="section section-alt video-section" id="video" aria-label="Video Kawasan <?= h($project['short_name']) ?>">
      <div class="container">
        <div class="section-head">
          <p class="section-kicker">Video Kawasan</p>
          <h2 class="section-title">Lihat suasana perumahan dan progres pembangunan</h2>
          <p class="section-lead">Cuplikan video kawasan <?= h($project['name']) ?> di Ciampea, Bogor.</p>
        </div>

        <div class="video-showcase-card reveal-on-scroll">
          <div class="video-frame">
            <video
              class="showcase-video"
              id="showcase-video"
              autoplay
              loop
              muted
              playsinline
              controls
              preload="metadata"
              poster="<?= safeAssetUrl((string) $project['hero_image']) ?>"
            >
              <source src="src/assets/Video/Looping.mp4" type="video/mp4">
              Browser Anda tidak mendukung pemutaran video HTML5.
            </video>
            <div class="video-fallback-card" id="video-fallback" hidden>
              <strong>Video Kawasan <?= h($project['short_name']) ?></strong>
              <span>Video belum dapat diputar di browser ini. Anda tetap dapat menjadwalkan survei langsung ke lokasi.</span>
            </div>
          </div>
          <div class="video-caption-bar">
            <p class="video-caption-text">
              <strong>Video <?= h($project['short_name']) ?></strong> · <?= h($project['location']) ?>
            </p>
            <a href="<?= h($defaultWaUrl) ?>" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" id="video-wa-btn">
              Jadwalkan Survei Lokasi
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. Key Selling Points Bento-Grid & 3-Step Buyer Journey -->
    <section class="section" id="keunggulan">
      <div class="container">
        <div class="section-head">
          <p class="section-kicker">Mengapa Bumi Indah Lestari 2</p>
          <h2 class="section-title">Skema subsidi jelas dengan rumah siap langsung ditempati</h2>
          <p class="section-lead">Cocok untuk keluarga di Bogor Barat agar tidak terbebani biaya renovasi dapur puluhan juta setelah akad kredit.</p>
        </div>

        <div class="bento-grid">
          <?php foreach ($benefits as $index => $item): ?>
            <article class="bento-card <?= ($index === 0 || $index === 3) ? 'bento-wide' : '' ?> reveal-on-scroll">
              <span class="bento-index tabular-nums">0<?= $index + 1 ?></span>
              <h3 class="bento-title"><?= h($item['title'] ?? '') ?></h3>
              <p class="bento-detail"><?= h($item['detail'] ?? '') ?></p>
            </article>
          <?php endforeach; ?>
        </div>

        <!-- Step-by-Step Buyer Journey (Alur Pembelian) -->
        <div class="journey-block reveal-on-scroll">
          <div class="journey-header">
            <p class="section-kicker">Alur Pembelian</p>
            <h2 class="section-title">Tiga langkah mudah punya rumah tanpa biaya tersembunyi</h2>
          </div>

          <ol class="journey-grid">
            <?php foreach ($journey as $step): ?>
              <li class="journey-step">
                <span class="journey-number tabular-nums"><?= h($step['step'] ?? '') ?>.</span>
                <h3 class="journey-title"><?= h($step['title'] ?? '') ?></h3>
                <p class="journey-desc"><?= h($step['description'] ?? '') ?></p>
              </li>
            <?php endforeach; ?>
          </ol>
        </div>
      </div>
    </section>

    <!-- 3. Dynamic House Type Showcase & Before/After Renovation Explorer -->
    <section class="section section-alt" id="tipe-rumah">
      <div class="container">
        <div class="section-head section-head-row">
          <div>
            <p class="section-kicker">Tipe Rumah &amp; Spesifikasi</p>
            <h2 class="section-title">Pilihan tipe rumah dan kondisi dapur siap huni</h2>
          </div>
          <div class="segmented-control" role="tablist" aria-label="Pilih tipe rumah" id="house-type-tabs">
            <?php foreach ($houseTypes as $idx => $ht): ?>
              <button
                type="button"
                role="tab"
                class="seg-btn <?= $idx === 0 ? 'is-active' : '' ?>"
                aria-selected="<?= $idx === 0 ? 'true' : 'false' ?>"
                data-house-id="<?= h($ht['id'] ?? '') ?>"
              >
                <?= h($ht['name'] ?? '') ?>
              </button>
            <?php endforeach; ?>
          </div>
        </div>

        <?php if ($primaryHouse !== null): ?>
        <div class="house-showcase" id="house-showcase-panel">
          <!-- Primary Exterior & Specs -->
          <div class="house-primary-grid">
            <div class="house-gallery-col">
              <div class="media-frame house-photo-frame">
                <img
                  id="house-main-image"
                  src="<?= safeAssetUrl((string) ($primaryHouse['image_url'] ?? '')) ?>"
                  alt="Fasad <?= h($primaryHouse['name'] ?? '') ?>"
                  referrerpolicy="no-referrer"
                  class="cover-img"
                >
              </div>
              <div class="house-meta-strip">
                <div class="meta-stat">
                  <span class="meta-stat-label">Luas Bangunan</span>
                  <strong class="meta-stat-val tabular-nums" id="house-building-area"><?= h($primaryHouse['building_area'] ?? '') ?></strong>
                </div>
                <div class="meta-stat">
                  <span class="meta-stat-label">Luas Tanah</span>
                  <strong class="meta-stat-val tabular-nums" id="house-land-area"><?= h($primaryHouse['land_area'] ?? '') ?></strong>
                </div>
                <div class="meta-stat">
                  <span class="meta-stat-label">Dimensi Kavling</span>
                  <strong class="meta-stat-val tabular-nums" id="house-dimensions"><?= h($primaryHouse['dimensions'] ?? '') ?></strong>
                </div>
                <div class="meta-stat">
                  <span class="meta-stat-label">Kamar Tidur / Mandi</span>
                  <strong class="meta-stat-val tabular-nums" id="house-rooms"><?= (int) ($primaryHouse['bedrooms'] ?? 2) ?> KT · <?= (int) ($primaryHouse['bathrooms'] ?? 1) ?> KM</strong>
                </div>
              </div>
            </div>

            <div class="house-details-col">
              <p class="house-category-line" id="house-category"><?= h($primaryHouse['category'] ?? '') ?></p>
              <h3 class="house-name" id="house-name"><?= h($primaryHouse['name'] ?? '') ?></h3>
              <p class="house-tagline" id="house-tagline"><?= h($primaryHouse['tagline'] ?? '') ?></p>

              <div class="spec-columns">
                <div>
                  <h4 class="sub-heading">Spesifikasi Bangunan</h4>
                  <ul class="clean-list" id="house-specs-list">
                    <?php foreach (($primaryHouse['specs'] ?? []) as $sp): ?>
                      <li><?= h($sp) ?></li>
                    <?php endforeach; ?>
                  </ul>
                </div>
                <div>
                  <h4 class="sub-heading">Keuntungan Pembeli</h4>
                  <ul class="clean-list" id="house-benefits-list">
                    <?php foreach (($primaryHouse['benefits'] ?? []) as $bn): ?>
                      <li><?= h($bn) ?></li>
                    <?php endforeach; ?>
                  </ul>
                </div>
              </div>

              <div class="house-cta-row">
                <button type="button" class="btn btn-primary" id="select-house-type-btn" data-house-id="<?= h($primaryHouse['id'] ?? '') ?>">
                  Gunakan Tipe Ini untuk Booking
                </button>
                <a href="#siteplan" class="btn btn-outline">Lihat Kavling Tersedia</a>
              </div>
            </div>
          </div>

          <!-- Interactive Before / After Renovation Comparison -->
          <div class="renovation-explorer reveal-on-scroll">
            <div class="renovation-head">
              <div>
                <p class="section-kicker">Perbandingan Kondisi Serah Terima</p>
                <h3 class="renovation-title">Sudah Ada Dapur: Bandingkan Sebelum &amp; Sesudah Paket Mutu</h3>
              </div>
              <div class="segmented-control" role="tablist" aria-label="Perbandingan sebelum dan sesudah renovasi">
                <button type="button" role="tab" class="seg-btn is-active" id="tab-after-btn" aria-selected="true" data-reno-mode="after">
                  Sesudah (Standar Bumi Indah Lestari 2)
                </button>
                <button type="button" role="tab" class="seg-btn" id="tab-before-btn" aria-selected="false" data-reno-mode="before">
                  Sebelum (Rumah Subsidi Biasa)
                </button>
              </div>
            </div>

            <div class="renovation-grid">
              <div class="media-frame renovation-photo-frame">
                <img
                  id="reno-compare-image"
                  src="<?= safeAssetUrl((string) ($primaryHouse['after_image_url'] ?? '')) ?>"
                  alt="Kondisi dapur tertutup siap huni Bumi Indah Lestari 2"
                  referrerpolicy="no-referrer"
                  class="cover-img"
                >
                <div class="media-caption-bar" id="reno-image-label">
                  Standar Serah Terima · Dapur Tertutup &amp; Siap Pakai
                </div>
              </div>

              <div class="renovation-copy">
                <h4 class="sub-heading" id="reno-mode-heading">Sudah Termasuk dalam Biaya Peningkatan Mutu (<?= formatRupiah($upgradeFee) ?>)</h4>
                <p class="reno-caption" id="reno-caption-text"><?= h($primaryHouse['after_caption'] ?? '') ?></p>

                <ul class="upgrade-checklist" id="upgrade-checklist">
                  <?php foreach (($pricing['quality_upgrade_items'] ?? []) as $item): ?>
                    <li>
                      <span class="check-mark" aria-hidden="true">✓</span>
                      <span><?= h($item) ?></span>
                    </li>
                  <?php endforeach; ?>
                </ul>

                <p class="reno-note"><?= h($pricing['quality_upgrade_note'] ?? '') ?></p>
              </div>
            </div>
          </div>
        </div>
        <?php endif; ?>
      </div>
    </section>

    <!-- 4. Interactive Siteplan & Unit Selector -->
    <section class="section" id="siteplan">
      <div class="container">
        <div class="section-head section-head-row">
          <div>
            <p class="section-kicker">Peta Kavling (Siteplan)</p>
            <h2 class="section-title">Pilih langsung kavling yang Anda inginkan</h2>
            <p class="section-lead">Klik kavling berstatus <strong>Tersedia</strong> untuk melihat ukuran, posisi jalan, dan mengunci pilihan Booking Fee <?= formatRupiah($bookingFee) ?>.</p>
          </div>
          <div class="siteplan-summary" aria-live="polite">
            <span class="summary-stat"><strong class="tabular-nums" id="count-available"><?= $availableCount ?></strong> Tersedia</span>
            <span aria-hidden="true">·</span>
            <span class="summary-stat"><strong class="tabular-nums" id="count-booked"><?= $bookedCount ?></strong> Booked</span>
            <span aria-hidden="true">·</span>
            <span class="summary-stat"><strong class="tabular-nums" id="count-sold"><?= $soldCount ?></strong> Terjual</span>
          </div>
        </div>

        <div class="siteplan-toolbar">
          <div class="segmented-control" role="tablist" aria-label="Filter blok siteplan" id="block-filter-tabs">
            <button type="button" role="tab" class="seg-btn is-active" aria-selected="true" data-block-filter="ALL">Semua Blok</button>
            <?php foreach ($blocks as $blk): ?>
              <button type="button" role="tab" class="seg-btn" aria-selected="false" data-block-filter="<?= h($blk) ?>"><?= h($blk) ?></button>
            <?php endforeach; ?>
          </div>

          <div class="siteplan-legend" aria-label="Keterangan status kavling">
            <span class="legend-item"><span class="legend-swatch swatch-available" aria-hidden="true"></span>Tersedia</span>
            <span class="legend-item"><span class="legend-swatch swatch-booked" aria-hidden="true"></span>Booked</span>
            <span class="legend-item"><span class="legend-swatch swatch-sold" aria-hidden="true"></span>Terjual</span>
            <span class="legend-item"><span class="legend-swatch swatch-selected" aria-hidden="true"></span>Pilihan Anda</span>
          </div>
        </div>

        <div class="siteplan-layout">
          <div class="siteplan-canvas" aria-label="Peta blok kavling perumahan">
            <div class="siteplan-road">
              <span>Gerbang Utama · Jl. KH. Abdul Fatah</span>
              <span>Jalan Boulevard Cluster Lebar 6 Meter</span>
              <span>Arah Masjid &amp; Taman Bermain</span>
            </div>

            <div class="siteplan-blocks" id="siteplan-grid">
              <!-- Rendered cleanly via Vanilla JS from __PROPERTY_DATA__.units -->
            </div>
          </div>

          <aside class="unit-inspector" aria-label="Detail kavling terpilih" id="unit-inspector">
            <p class="section-kicker">Detail Kavling</p>
            <h3 class="inspector-title" id="inspector-unit-title">Pilih Kavling pada Peta</h3>
            <p class="inspector-status-text" id="inspector-unit-status">Klik salah satu nomor blok di sebelah kiri untuk memeriksa status dan spesifikasi kavling.</p>

            <dl class="inspector-dl">
              <div class="dl-row">
                <dt>Blok &amp; Nomor</dt>
                <dd class="tabular-nums" id="inspector-block-num">—</dd>
              </div>
              <div class="dl-row">
                <dt>Tipe Bangunan</dt>
                <dd id="inspector-house-type">—</dd>
              </div>
              <div class="dl-row">
                <dt>Dimensi Kavling</dt>
                <dd class="tabular-nums" id="inspector-dimensions">—</dd>
              </div>
              <div class="dl-row">
                <dt>Posisi &amp; Orientasi</dt>
                <dd id="inspector-position">—</dd>
              </div>
              <div class="dl-row">
                <dt>Booking Fee</dt>
                <dd class="tabular-nums" id="inspector-booking-fee"><?= formatRupiah($bookingFee) ?></dd>
              </div>
            </dl>

            <div class="inspector-actions">
              <button type="button" class="btn btn-primary btn-full" id="lock-unit-btn" disabled>
                Kunci Pilihan Unit Ini (<?= formatRupiah($bookingFee) ?>)
              </button>
              <a href="<?= h($defaultWaUrl) ?>" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-full" id="inspector-wa-btn">
                Tanya Unit Ini via WhatsApp
              </a>
            </div>
            <p class="inspector-feedback" id="inspector-feedback" role="status" aria-live="polite"></p>
          </aside>
        </div>
      </div>
    </section>

    <!-- 5. Transparent Cost & Installment Breakdown Simulator -->
    <section class="section section-alt" id="simulasi">
      <div class="container">
        <div class="section-head">
          <p class="section-kicker">Rincian Biaya Setelah ACC Bank</p>
          <h2 class="section-title">Rincian biaya jelas sejak awal, tanpa biaya tersembunyi</h2>
          <p class="section-lead">Atur lama cicilan Biaya Peningkatan Mutu sebelum Akad Kredit dan lihat estimasi angsuran KPR Subsidi FLAT sampai lunas.</p>
        </div>

        <div class="simulator-grid">
          <!-- Left: Exact Cost Breakdown Ledger -->
          <div class="cost-ledger-card">
            <h3 class="card-heading">Rincian Biaya All-In</h3>
            <p class="card-sub">Berlaku untuk skema KPR Subsidi FLPP setelah persetujuan (ACC) bank.</p>

            <table class="ledger-table">
              <caption class="sr-only">Rincian biaya kepemilikan rumah subsidi</caption>
              <tbody>
                <tr>
                  <td>
                    <strong>Booking Fee</strong>
                    <span class="ledger-sub">Langsung pilih blok &amp; nomor kavling</span>
                  </td>
                  <td class="ledger-amount tabular-nums" id="ledger-booking"><?= formatRupiah($bookingFee) ?></td>
                </tr>
                <tr>
                  <td>
                    <strong>Uang Muka / Down Payment (DP)</strong>
                    <span class="ledger-sub">Promo bebas uang muka</span>
                  </td>
                  <td class="ledger-amount tabular-nums" id="ledger-dp"><?= formatRupiah($dpAmount) ?></td>
                </tr>
                <tr>
                  <td>
                    <strong>Biaya KPR Bank &amp; Biaya Notaris</strong>
                    <span class="ledger-sub">Ditanggung pengembang sepenuhnya</span>
                  </td>
                  <td class="ledger-amount tabular-nums text-emerald">Rp 0 (Gratis)</td>
                </tr>
                <tr>
                  <td>
                    <strong>Biaya Peningkatan Mutu</strong>
                    <span class="ledger-sub">Tutup dapur, dak talang air, dak toren, wastafel &amp; meja kompor</span>
                  </td>
                  <td class="ledger-amount tabular-nums" id="ledger-upgrade"><?= formatRupiah($upgradeFee) ?></td>
                </tr>
              </tbody>
              <tfoot>
                <tr class="ledger-total-row">
                  <td>
                    <strong>Total Biaya All-In</strong>
                    <span class="ledger-sub">Bisa dicicil sebelum Akad Kredit / rumah siap huni</span>
                  </td>
                  <td class="ledger-total-amount tabular-nums" id="ledger-total"><?= formatRupiah($totalAllIn) ?></td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- Right: Interactive Sliders & KPR Flat Simulator -->
          <div class="simulator-controls-card">
            <div class="sim-block">
              <div class="sim-label-row">
                <label for="upgrade-months-slider" class="sim-label">Cicilan Biaya Peningkatan Mutu (Sebelum Akad)</label>
                <strong class="sim-highlight tabular-nums" id="sim-months-label"><?= $defaultMonths ?>× Cicilan (<?= $defaultMonths ?> Bulan)</strong>
              </div>
              <input
                type="range"
                id="upgrade-months-slider"
                class="range-slider"
                min="1"
                max="<?= $maxMonths ?>"
                step="1"
                value="<?= $defaultMonths ?>"
                aria-label="Jumlah bulan cicilan biaya peningkatan mutu"
              >
              <div class="range-scale tabular-nums">
                <span>1× (Tunai)</span>
                <span><?= $maxMonths ?>× (Maksimal)</span>
              </div>

              <div class="sim-result-row">
                <div>
                  <span class="result-label">Angsuran Peningkatan Mutu per Bulan</span>
                  <strong class="result-value tabular-nums" id="sim-upgrade-monthly"><?= formatRupiah((int) ceil($upgradeFee / $defaultMonths)) ?> / bln</strong>
                </div>
                <div>
                  <span class="result-label">Total Dibayar Saat Booking</span>
                  <strong class="result-value-sm tabular-nums" id="sim-booking-now"><?= formatRupiah($bookingFee) ?></strong>
                </div>
              </div>
            </div>

            <hr class="hairline-divider">

            <div class="sim-block">
              <div class="sim-label-row">
                <span class="sim-label">Estimasi Angsuran KPR Subsidi (FLAT Sampai Lunas)</span>
                <span class="sim-meta tabular-nums">Bunga Tetap <?= h((string) ($pricing['kpr_interest_rate'] ?? 5)) ?>% / thn</span>
              </div>

              <div class="segmented-control tenor-control" role="group" aria-label="Pilih tenor KPR Subsidi" id="kpr-tenor-group">
                <button type="button" class="seg-btn" data-tenor="10" aria-pressed="false">10 Tahun</button>
                <button type="button" class="seg-btn is-active" data-tenor="15" aria-pressed="true">15 Tahun</button>
                <button type="button" class="seg-btn" data-tenor="20" aria-pressed="false">20 Tahun</button>
              </div>

              <div class="sim-result-row">
                <div>
                  <span class="result-label">Perkiraan Cicilan KPR FLAT / Bulan</span>
                  <strong class="result-value tabular-nums" id="sim-kpr-monthly">Rp 1.462.600 / bln</strong>
                </div>
                <div>
                  <span class="result-label">Plafon KPR Subsidi</span>
                  <strong class="result-value-sm tabular-nums" id="sim-kpr-plafon"><?= formatRupiah((int) ($pricing['subsidi_ceiling_price'] ?? 185000000)) ?></strong>
                </div>
              </div>

              <a href="<?= h($defaultWaUrl) ?>" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-full" id="sim-wa-btn">
                Kirim Hasil Simulasi Ini ke WhatsApp Marketing
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. Interactive 3-Step KPR Qualification & BI Checking Readiness Quiz -->
    <section class="section" id="cek-kpr">
      <div class="container">
        <div class="quiz-shell">
          <div class="quiz-intro">
            <p class="section-kicker">Cek Kelayakan KPR &amp; BI Checking</p>
            <h2 class="section-title">Cek kesiapan KPR Subsidi Anda sekarang</h2>
            <p class="section-lead">Langkah pertama pengajuan di Bumi Indah Lestari 2 adalah cek awal BI Checking (SLIK OJK) memakai foto KTP. Silakan jawab 3 pertanyaan singkat di bawah ini.</p>

            <ol class="quiz-steps-indicator" aria-label="Tahapan kuis kelayakan">
              <li class="quiz-step-dot is-active" data-step-ind="1"><span>01.</span> Penghasilan Bulanan</li>
              <li class="quiz-step-dot" data-step-ind="2"><span>02.</span> Status Rumah Pertama</li>
              <li class="quiz-step-dot" data-step-ind="3"><span>03.</span> Kesiapan KTP &amp; SLIK</li>
            </ol>
          </div>

          <div class="quiz-card">
            <form id="kpr-quiz-form" novalidate>
              <!-- Step 1 -->
              <div class="quiz-pane" data-quiz-step="1">
                <h3 class="quiz-question">01. Berapa kisaran penghasilan bulanan Anda (atau gabungan pasangan)?</h3>
                <p class="quiz-hint">Program KPR Subsidi FLPP diperuntukkan bagi masyarakat berpenghasilan tetap maupun wiraswasta sesuai batas ketentuan pemerintah.</p>
                <div class="quiz-options" role="radiogroup" aria-label="Kisaran penghasilan bulanan">
                  <label class="quiz-option">
                    <input type="radio" name="income" value="under_4">
                    <span>Di bawah Rp 4.000.000 / bulan</span>
                  </label>
                  <label class="quiz-option">
                    <input type="radio" name="income" value="4_to_6">
                    <span>Rp 4.000.000 – Rp 6.000.000 / bulan</span>
                  </label>
                  <label class="quiz-option">
                    <input type="radio" name="income" value="6_to_8">
                    <span>Rp 6.000.000 – Rp 8.000.000 / bulan</span>
                  </label>
                  <label class="quiz-option">
                    <input type="radio" name="income" value="above_8">
                    <span>Di atas Rp 8.000.000 / bulan (Cek Skema Gabungan / Komersil)</span>
                  </label>
                </div>
                <p class="form-error" id="quiz-err-1" role="alert"></p>
                <div class="quiz-nav">
                  <button type="button" class="btn btn-primary" data-quiz-next="2">Lanjut ke Langkah 2</button>
                </div>
              </div>

              <!-- Step 2 -->
              <div class="quiz-pane" data-quiz-step="2" hidden>
                <h3 class="quiz-question">02. Apakah ini pengajuan rumah pertama Anda?</h3>
                <p class="quiz-hint">Syarat utama subsidi pemerintah adalah pemohon belum pernah memiliki rumah atas nama pribadi dan belum pernah menerima subsidi KPR.</p>
                <div class="quiz-options" role="radiogroup" aria-label="Status kepemilikan rumah pertama">
                  <label class="quiz-option">
                    <input type="radio" name="first_home" value="yes_first">
                    <span>Ya, ini rumah pertama saya &amp; belum pernah KPR Subsidi</span>
                  </label>
                  <label class="quiz-option">
                    <input type="radio" name="first_home" value="married_check">
                    <span>Sudah menikah, pasangan belum memiliki rumah</span>
                  </label>
                  <label class="quiz-option">
                    <input type="radio" name="first_home" value="already_owned">
                    <span>Sudah pernah memiliki KPR sebelumnya (Konsultasi opsi non-subsidi)</span>
                  </label>
                </div>
                <p class="form-error" id="quiz-err-2" role="alert"></p>
                <div class="quiz-nav">
                  <button type="button" class="btn btn-outline" data-quiz-prev="1">Kembali</button>
                  <button type="button" class="btn btn-primary" data-quiz-next="3">Lanjut ke Langkah 3</button>
                </div>
              </div>

              <!-- Step 3 -->
              <div class="quiz-pane" data-quiz-step="3" hidden>
                <h3 class="quiz-question">03. Kesiapan Foto KTP &amp; Riwayat BI Checking (SLIK OJK)</h3>
                <p class="quiz-hint">Isi data singkat agar tim marketing kami dapat membantu pengecekan BI Checking awal dengan cepat.</p>

                <div class="form-grid-2">
                  <div class="field-group">
                    <label for="quiz-name" class="field-label">Nama Lengkap Sesuai KTP</label>
                    <input type="text" id="quiz-name" name="buyer_name" class="text-input" placeholder="Contoh: Budi Santoso" required>
                  </div>
                  <div class="field-group">
                    <label for="quiz-phone" class="field-label">Nomor WhatsApp Aktif</label>
                    <input type="tel" id="quiz-phone" name="buyer_phone" class="text-input" placeholder="Contoh: 081234567890" required>
                  </div>
                </div>

                <div class="quiz-options" role="radiogroup" aria-label="Status riwayat kredit dan kesiapan KTP">
                  <label class="quiz-option">
                    <input type="radio" name="ktp_status" value="ready_clean">
                    <span>KTP siap difoto &amp; riwayat cicilan / paylater lancar tanpa tunggakan</span>
                  </label>
                  <label class="quiz-option">
                    <input type="radio" name="ktp_status" value="ready_check">
                    <span>KTP siap difoto, mohon bantu cek status BI Checking terlebih dahulu</span>
                  </label>
                  <label class="quiz-option">
                    <input type="radio" name="ktp_status" value="need_guidance">
                    <span>Pernah ada tunggakan kecil / butuh konsultasi perbaikan SLIK</span>
                  </label>
                </div>
                <p class="form-error" id="quiz-err-3" role="alert"></p>
                <div class="quiz-nav">
                  <button type="button" class="btn btn-outline" data-quiz-prev="2">Kembali</button>
                  <button type="submit" class="btn btn-primary">Lihat Hasil Kelayakan KPR</button>
                </div>
              </div>
            </form>

            <!-- Quiz Result Panel -->
            <div class="quiz-result" id="quiz-result-panel" hidden aria-live="polite">
              <p class="section-kicker" id="quiz-result-kicker">Hasil Screening Awal</p>
              <h3 class="quiz-result-title" id="quiz-result-title"></h3>
              <p class="quiz-result-desc" id="quiz-result-desc"></p>
              <ul class="clean-list" id="quiz-result-steps"></ul>
              <div class="quiz-nav">
                <a href="<?= h($defaultWaUrl) ?>" target="_blank" rel="noopener noreferrer" class="btn btn-primary" id="quiz-wa-submit-btn">
                  Kirim Foto KTP untuk BI Checking via WhatsApp
                </a>
                <button type="button" class="btn btn-outline" id="quiz-reset-btn">Ulangi Kuis</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 7. Strategic Location & Proximity to Kampus IPB -->
    <section class="section section-alt" id="lokasi">
      <div class="container">
        <div class="section-head">
          <p class="section-kicker">Lokasi di Bogor Barat</p>
          <h2 class="section-title">10 Menit ke Kampus IPB Dramaga, akses harian mudah dijangkau</h2>
          <p class="section-lead"><?= h($project['location']) ?></p>
        </div>

        <div class="location-grid">
          <div class="proximity-list">
            <?php foreach ($proximity as $prox): ?>
              <article class="proximity-item">
                <strong class="proximity-time tabular-nums"><?= h($prox['time'] ?? '') ?></strong>
                <div>
                  <h3 class="proximity-place"><?= h($prox['place'] ?? '') ?></h3>
                  <p class="proximity-detail"><?= h($prox['detail'] ?? '') ?></p>
                </div>
              </article>
            <?php endforeach; ?>

            <div class="location-actions">
              <a
                href="https://www.google.com/maps/search/?api=1&amp;query=<?= $mapsQueryEnc ?>"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-primary"
              >
                Buka Rute di Google Maps
              </a>
              <a href="<?= h($defaultWaUrl) ?>" target="_blank" rel="noopener noreferrer" class="btn btn-outline" id="location-wa-btn">
                Jadwalkan Survei Lokasi
              </a>
            </div>
          </div>

          <div class="map-frame-card">
            <iframe
              title="Peta lokasi <?= h($project['name']) ?> dekat Kampus IPB Dramaga"
              src="https://maps.google.com/maps?q=<?= $mapsQueryEnc ?>&amp;t=&amp;z=14&amp;ie=UTF8&amp;iwloc=&amp;output=embed"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              class="map-iframe"
            ></iframe>
            <div class="map-caption">
              <span>Jl. KH. Abdul Fatah, Bojong Jengkol, Cinangneng, Ciampea</span>
              <span><?= h($project['office_hours']) ?></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Quiet Footer with Discreet Admin Login Trigger -->
  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand-col">
        <strong class="footer-wordmark"><?= h($project['name']) ?></strong>
        <p class="footer-address"><?= h($project['location']) ?></p>
        <p class="footer-hours">Kantor Pemasaran Buka: <?= h($project['office_hours']) ?></p>
      </div>

      <nav class="footer-links" aria-label="Navigasi footer">
        <a href="#video">Video</a>
        <a href="#tipe-rumah">Tipe Rumah</a>
        <a href="#siteplan">Siteplan</a>
        <a href="#simulasi">Simulasi Biaya</a>
        <a href="#cek-kpr">Cek KPR</a>
        <a href="#lokasi">Lokasi</a>
      </nav>

      <div class="footer-meta">
        <span>© <?= date('Y') ?> <?= h($project['short_name']) ?></span>
        <span aria-hidden="true">·</span>
        <a href="admin.php" class="admin-login-link" id="footer-admin-link">Admin Login</a>
      </div>
    </div>
  </footer>

  <!-- Direct WhatsApp Lead Conversion Bar (Compact, respects <= 15% mobile height cap) -->
  <div class="wa-conversion-bar" id="wa-conversion-bar" role="region" aria-label="Konfirmasi booking cepat WhatsApp">
    <div class="container wa-bar-inner">
      <div class="wa-bar-summary">
        <span class="wa-bar-label">Pilihan Anda</span>
        <strong class="wa-bar-selection" id="wa-bar-selection">
          <?= h($primaryHouse['name'] ?? 'Tipe 30/60 Subsidi Siap Huni') ?> · Belum pilih kavling · Booking <?= formatRupiah($bookingFee) ?>
        </strong>
      </div>
      <a href="<?= h($defaultWaUrl) ?>" target="_blank" rel="noopener noreferrer" class="btn btn-primary wa-bar-cta" id="floating-wa-btn">
        Chat WhatsApp Sekarang
      </a>
    </div>
  </div>

  <script>
    window.__PROPERTY_DATA__ = <?= $safeClientJson ?>;
  </script>
  <script src="script.js" defer></script>
</body>
</html>
