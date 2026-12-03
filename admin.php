<?php
/**
 * Perumahan Subsidi Bumi Indah Lestari 2 — Super User Admin Panel
 * Pure Native PHP + HTML5 + CSS3 + Vanilla JavaScript (Zero external dependencies)
 *
 * AUTHENTICATION & DEPLOYMENT NOTES:
 * - Preferred production setup: Set environment variables ADMIN_USERNAME (default: "admin")
 *   and ADMIN_PASSWORD in your server environment (Apache SetEnv, Nginx fastcgi_param, or hosting panel).
 * - First-run convenience setup: If ADMIN_PASSWORD is not set and .admin_auth.json does not exist yet,
 *   this page displays a one-time "Setup Akun Super User" screen that securely hashes your chosen password
 *   using password_hash(..., PASSWORD_BCRYPT) and saves it to .admin_auth.json (never plaintext).
 * - A configured ADMIN_PASSWORD environment variable always overrides any saved fallback hash.
 */

declare(strict_types=1);

// Configure secure session cookie parameters before starting session
$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');

session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'httponly' => true,
    'secure' => $isHttps,
    'samesite' => $isHttps ? 'None' : 'Lax',
]);
session_start();

require_once __DIR__ . '/includes/property_repository.php';

$dataFile = __DIR__ . '/data.json';
$authFile = __DIR__ . '/.admin_auth.json';
$uploadsDir = __DIR__ . '/uploads';

// Generate CSRF token for session
if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

/**
 * Handles secure local image upload into /uploads/ (MIME check, extension allowlist, size limit).
 */
function handleImageUpload(string $fieldName, string $uploadsDir): ?string
{
    if (!isset($_FILES[$fieldName]) || !is_array($_FILES[$fieldName])) {
        return null;
    }
    $file = $_FILES[$fieldName];
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    if (($file['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) {
        throw new RuntimeException('Gagal mengunggah berkas gambar.');
    }
    if (($file['size'] ?? 0) > 3 * 1024 * 1024) {
        throw new RuntimeException('Ukuran gambar maksimal 3 MB.');
    }

    $tmpPath = (string) ($file['tmp_name'] ?? '');
    if (!is_uploaded_file($tmpPath)) {
        throw new RuntimeException('Berkas unggahan tidak valid.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($tmpPath);
    $allowedMimes = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    if (!isset($allowedMimes[$mime])) {
        throw new RuntimeException('Format gambar harus JPG, PNG, atau WebP.');
    }

    if (!is_dir($uploadsDir) && !mkdir($uploadsDir, 0755, true)) {
        throw new RuntimeException('Direktori uploads tidak dapat dibuat.');
    }

    $ext = $allowedMimes[$mime];
    $safeFilename = 'prop_' . date('Ymd_His') . '_' . bin2hex(random_bytes(5)) . '.' . $ext;
    $realUploads = realpath($uploadsDir);
    if ($realUploads === false) {
        throw new RuntimeException('Direktori uploads tidak valid.');
    }
    $destPath = $realUploads . DIRECTORY_SEPARATOR . $safeFilename;
    if (strpos($destPath, $realUploads . DIRECTORY_SEPARATOR) !== 0) {
        throw new RuntimeException('Jalur penyimpanan berkas tidak diizinkan.');
    }

    if (!move_uploaded_file($tmpPath, $destPath)) {
        throw new RuntimeException('Gagal menyimpan berkas gambar ke server.');
    }

    return 'uploads/' . $safeFilename;
}

// Determine authentication configuration (env var overrides database / fallback hash file)
$envUser = trim((string) (getenv('ADMIN_USERNAME') ?: 'admin'));
$envPass = (string) (getenv('ADMIN_PASSWORD') ?: '');
$needsFirstRunSetup = ($envPass === '' && !hasSavedAdminAccount($dataFile, $authFile));

$flashSuccess = '';
$flashError = '';
$activeTab = isset($_GET['tab']) && in_array($_GET['tab'], ['houses', 'units', 'pricing'], true)
    ? (string) $_GET['tab']
    : 'houses';

// Process POST requests
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $submittedToken = (string) ($_POST['csrf_token'] ?? '');
    if (!hash_equals((string) $_SESSION['csrf_token'], $submittedToken)) {
        $flashError = 'Sesi keamanan tidak valid. Silakan muat ulang halaman dan coba lagi.';
    } else {
        $action = (string) ($_POST['action'] ?? '');

        if ($action === 'setup_admin' && $needsFirstRunSetup) {
            $newUser = trim((string) ($_POST['username'] ?? 'admin'));
            $newPass = (string) ($_POST['password'] ?? '');
            $confirmPass = (string) ($_POST['password_confirm'] ?? '');

            if ($newUser === '' || strlen($newUser) < 3) {
                $flashError = 'Username minimal 3 karakter.';
            } elseif (strlen($newPass) < 8) {
                $flashError = 'Kata sandi Super User minimal 8 karakter.';
            } elseif ($newPass !== $confirmPass) {
                $flashError = 'Konfirmasi kata sandi tidak cocok.';
            } else {
                $hash = password_hash($newPass, PASSWORD_BCRYPT);
                if (createAdminUserRecord($dataFile, $authFile, $newUser, $hash)) {
                    session_regenerate_id(true);
                    $_SESSION['is_super_admin'] = true;
                    $_SESSION['admin_username'] = $newUser;
                    $needsFirstRunSetup = false;
                    $flashSuccess = 'Akun Super User berhasil dibuat dan Anda telah masuk.';
                } else {
                    $flashError = 'Gagal menyimpan kredensial Super User.';
                }
            }
        } elseif ($action === 'login' && !$needsFirstRunSetup) {
            $inputUser = trim((string) ($_POST['username'] ?? ''));
            $inputPass = (string) ($_POST['password'] ?? '');
            $valid = false;

            if ($envPass !== '') {
                $valid = hash_equals($envUser, $inputUser) && hash_equals($envPass, $inputPass);
            } else {
                $account = findAdminUserByUsername($dataFile, $authFile, $inputUser);
                if ($account !== null) {
                    $valid = password_verify($inputPass, (string) $account['password_hash']);
                }
            }

            if ($valid) {
                session_regenerate_id(true);
                $_SESSION['is_super_admin'] = true;
                $_SESSION['admin_username'] = $inputUser;
                $flashSuccess = 'Selamat datang kembali di Super User Admin Panel.';
            } else {
                $flashError = 'Username atau kata sandi tidak sesuai.';
            }
        } elseif ($action === 'logout') {
            $_SESSION = [];
            session_destroy();
            header('Location: admin.php');
            exit;
        } elseif (!empty($_SESSION['is_super_admin'])) {
            // Authenticated Admin CRUD mutations (MySQL PDO with JSON fallback)
            $storageModeTmp = null;
            $dbErrTmp = null;
            $data = loadPropertyData($dataFile, $authFile, $storageModeTmp, $dbErrTmp);

            try {
                if ($action === 'save_house') {
                    $activeTab = 'houses';
                    $houseId = trim((string) ($_POST['house_id'] ?? ''));
                    $name = trim((string) ($_POST['name'] ?? ''));
                    if ($name === '') {
                        throw new RuntimeException('Nama tipe rumah wajib diisi.');
                    }

                    $uploadedMain = handleImageUpload('image_file', $uploadsDir);
                    $uploadedBefore = handleImageUpload('before_image_file', $uploadsDir);
                    $uploadedAfter = handleImageUpload('after_image_file', $uploadsDir);

                    $specsLines = array_values(array_filter(array_map('trim', preg_split('/\r\n|\r|\n/', (string) ($_POST['specs'] ?? '')))));
                    $benefitLines = array_values(array_filter(array_map('trim', preg_split('/\r\n|\r|\n/', (string) ($_POST['benefits'] ?? '')))));

                    $existingIdx = null;
                    foreach ($data['house_types'] as $idx => $ht) {
                        if (($ht['id'] ?? '') === $houseId && $houseId !== '') {
                            $existingIdx = $idx;
                            break;
                        }
                    }

                    $newId = $existingIdx !== null
                        ? $houseId
                        : 'type-' . strtolower(preg_replace('/[^a-z0-9]+/i', '-', $name)) . '-' . substr(bin2hex(random_bytes(3)), 0, 4);

                    $existing = $existingIdx !== null ? $data['house_types'][$existingIdx] : [];
                    $imageUrl = $uploadedMain
                        ?? safeUrlInput((string) ($_POST['image_url'] ?? ''))
                        ?: ($existing['image_url'] ?? '/src/assets/images/house_type_30_60_1796268373465.jpg');
                    $beforeUrl = $uploadedBefore
                        ?? safeUrlInput((string) ($_POST['before_image_url'] ?? ''))
                        ?: ($existing['before_image_url'] ?? '/src/assets/images/kitchen_before_standard_1796268374907.jpg');
                    $afterUrl = $uploadedAfter
                        ?? safeUrlInput((string) ($_POST['after_image_url'] ?? ''))
                        ?: ($existing['after_image_url'] ?? '/src/assets/images/kitchen_after_ready_1796268375041.jpg');

                    $houseRecord = [
                        'id' => $newId,
                        'name' => $name,
                        'category' => trim((string) ($_POST['category'] ?? 'KPR Subsidi FLPP')),
                        'tagline' => trim((string) ($_POST['tagline'] ?? '')),
                        'building_area' => trim((string) ($_POST['building_area'] ?? '30 m²')),
                        'land_area' => trim((string) ($_POST['land_area'] ?? '60 m²')),
                        'dimensions' => trim((string) ($_POST['dimensions'] ?? '6m × 10m')),
                        'bedrooms' => max(1, (int) ($_POST['bedrooms'] ?? 2)),
                        'bathrooms' => max(1, (int) ($_POST['bathrooms'] ?? 1)),
                        'image_url' => $imageUrl,
                        'before_image_url' => $beforeUrl,
                        'after_image_url' => $afterUrl,
                        'before_caption' => trim((string) ($_POST['before_caption'] ?? '')),
                        'after_caption' => trim((string) ($_POST['after_caption'] ?? '')),
                        'specs' => $specsLines,
                        'benefits' => $benefitLines,
                    ];

                    saveHouseTypeRecord($dataFile, $authFile, $houseRecord);
                    $flashSuccess = $existingIdx !== null
                        ? "Tipe rumah \"{$name}\" berhasil diperbarui."
                        : "Tipe rumah baru \"{$name}\" berhasil ditambahkan.";
                } elseif ($action === 'delete_house') {
                    $activeTab = 'houses';
                    $deleteId = trim((string) ($_POST['house_id'] ?? ''));
                    deleteHouseTypeRecord($dataFile, $authFile, $deleteId);
                    $flashSuccess = 'Tipe rumah berhasil dihapus.';
                } elseif ($action === 'save_unit') {
                    $activeTab = 'units';
                    $unitId = trim((string) ($_POST['unit_id'] ?? ''));
                    $block = trim((string) ($_POST['block'] ?? 'Blok A'));
                    $number = trim((string) ($_POST['number'] ?? ''));
                    $houseTypeId = trim((string) ($_POST['house_type_id'] ?? ''));
                    $status = (string) ($_POST['status'] ?? 'Available');
                    if (!in_array($status, ['Available', 'Booked', 'Sold'], true)) {
                        $status = 'Available';
                    }
                    if ($number === '') {
                        throw new RuntimeException('Nomor kavling wajib diisi (contoh: A-06).');
                    }

                    $houseTypeName = 'Tipe 30/60 Subsidi Siap Huni';
                    foreach ($data['house_types'] as $ht) {
                        if (($ht['id'] ?? '') === $houseTypeId) {
                            $houseTypeName = (string) ($ht['name'] ?? $houseTypeName);
                            break;
                        }
                    }

                    $existingIdx = null;
                    foreach ($data['units'] as $idx => $u) {
                        if (($u['id'] ?? '') === $unitId && $unitId !== '') {
                            $existingIdx = $idx;
                            break;
                        }
                    }

                    $unitRecord = [
                        'id' => $existingIdx !== null ? $unitId : 'unit-' . strtolower(preg_replace('/[^a-z0-9]+/i', '', $number)) . '-' . substr(bin2hex(random_bytes(2)), 0, 4),
                        'block' => $block,
                        'number' => $number,
                        'house_type_id' => $houseTypeId,
                        'house_type_name' => $houseTypeName,
                        'dimensions' => trim((string) ($_POST['dimensions'] ?? '6m × 10m')),
                        'position' => trim((string) ($_POST['position'] ?? 'Jalan Utama 6m')),
                        'status' => $status,
                    ];

                    saveUnitRecord($dataFile, $authFile, $unitRecord);
                    $flashSuccess = $existingIdx !== null
                        ? "Kavling {$number} berhasil diperbarui."
                        : "Kavling baru {$number} ({$block}) berhasil ditambahkan.";
                } elseif ($action === 'toggle_unit_status') {
                    $activeTab = 'units';
                    $unitId = trim((string) ($_POST['unit_id'] ?? ''));
                    $newStatus = (string) ($_POST['status'] ?? 'Available');
                    if (!in_array($newStatus, ['Available', 'Booked', 'Sold'], true)) {
                        throw new RuntimeException('Status kavling tidak valid.');
                    }
                    $updatedNumber = updateUnitStatusRecord($dataFile, $authFile, $unitId, $newStatus);
                    if ($updatedNumber !== null) {
                        $flashSuccess = "Status kavling {$updatedNumber} diubah menjadi {$newStatus}.";
                    }
                } elseif ($action === 'delete_unit') {
                    $activeTab = 'units';
                    $deleteId = trim((string) ($_POST['unit_id'] ?? ''));
                    deleteUnitRecord($dataFile, $authFile, $deleteId);
                    $flashSuccess = 'Kavling berhasil dihapus dari siteplan.';
                } elseif ($action === 'save_pricing_promo') {
                    $activeTab = 'pricing';
                    $updatedProject = $data['project'];
                    $updatedPricing = $data['pricing'];

                    $updatedProject['name'] = trim((string) ($_POST['project_name'] ?? $updatedProject['name']));
                    $updatedProject['short_name'] = trim((string) ($_POST['short_name'] ?? $updatedProject['short_name']));
                    $updatedProject['tagline'] = trim((string) ($_POST['tagline'] ?? $updatedProject['tagline']));
                    $updatedProject['hero_subtitle'] = trim((string) ($_POST['hero_subtitle'] ?? $updatedProject['hero_subtitle']));
                    $updatedProject['location'] = trim((string) ($_POST['location'] ?? $updatedProject['location']));
                    $updatedProject['maps_query'] = trim((string) ($_POST['location'] ?? $updatedProject['maps_query']));
                    $updatedProject['whatsapp_number'] = preg_replace('/[^0-9]/', '', (string) ($_POST['whatsapp_number'] ?? $updatedProject['whatsapp_number']));
                    $updatedProject['sales_name'] = trim((string) ($_POST['sales_name'] ?? $updatedProject['sales_name']));
                    $updatedProject['office_hours'] = trim((string) ($_POST['office_hours'] ?? $updatedProject['office_hours']));

                    $updatedPricing['booking_fee'] = max(0, (int) ($_POST['booking_fee'] ?? 1850000));
                    $updatedPricing['dp_amount'] = max(0, (int) ($_POST['dp_amount'] ?? 0));
                    $updatedPricing['quality_upgrade_fee'] = max(0, (int) ($_POST['quality_upgrade_fee'] ?? 15000000));
                    $updatedPricing['quality_upgrade_note'] = trim((string) ($_POST['quality_upgrade_note'] ?? ''));
                    $updatedPricing['quality_upgrade_items'] = array_values(array_filter(array_map(
                        'trim',
                        preg_split('/\r\n|\r|\n/', (string) ($_POST['quality_upgrade_items'] ?? ''))
                    )));
                    $updatedPricing['installment_max_months'] = max(1, min(24, (int) ($_POST['installment_max_months'] ?? 6)));
                    $updatedPricing['subsidi_ceiling_price'] = max(50000000, (int) ($_POST['subsidi_ceiling_price'] ?? 185000000));
                    $updatedPricing['kpr_interest_rate'] = max(1, min(20, (float) ($_POST['kpr_interest_rate'] ?? 5)));

                    saveProjectAndPricingSettings($dataFile, $authFile, $updatedProject, $updatedPricing);
                    $flashSuccess = 'Pengaturan biaya, promo, dan kontak WhatsApp berhasil disimpan.';
                }
            } catch (Throwable $e) {
                $flashError = $e->getMessage();
            }
        }
    }
}

$isAuthed = !empty($_SESSION['is_super_admin']);
$storageMode = 'json_fallback';
$dbError = null;
$data = loadPropertyData($dataFile, $authFile, $storageMode, $dbError);
$dbConfig = getDatabaseConfig();
$project = $data['project'] ?? [];
$pricing = $data['pricing'] ?? [];
$houseTypes = $data['house_types'] ?? [];
$units = $data['units'] ?? [];

$editingHouse = null;
if ($isAuthed && isset($_GET['edit_house'])) {
    foreach ($houseTypes as $ht) {
        if (($ht['id'] ?? '') === $_GET['edit_house']) {
            $editingHouse = $ht;
            $activeTab = 'houses';
            break;
        }
    }
}

$editingUnit = null;
if ($isAuthed && isset($_GET['edit_unit'])) {
    foreach ($units as $u) {
        if (($u['id'] ?? '') === $_GET['edit_unit']) {
            $editingUnit = $u;
            $activeTab = 'units';
            break;
        }
    }
}

$countAvail = count(array_filter($units, fn($u) => ($u['status'] ?? '') === 'Available'));
$countBooked = count(array_filter($units, fn($u) => ($u['status'] ?? '') === 'Booked'));
$countSold = count(array_filter($units, fn($u) => ($u['status'] ?? '') === 'Sold'));
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin Panel | <?= h($project['short_name'] ?? 'Bumi Indah Lestari 2') ?></title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>
<body class="admin-body" data-page="admin">
  <?php if (!$isAuthed): ?>
    <main class="auth-shell">
      <div class="auth-card">
        <a href="index.php" class="auth-back-link">← Kembali ke Halaman Publik</a>
        <p class="section-kicker">Super User Panel</p>

        <?php if ($needsFirstRunSetup): ?>
          <h1 class="auth-title">Inisialisasi Akun Super User</h1>
          <p class="auth-desc">Buat username dan kata sandi Super User untuk mengelola tipe rumah, status siteplan, dan promo secara aman.</p>
        <?php else: ?>
          <h1 class="auth-title">Masuk Super User Admin</h1>
          <p class="auth-desc">Masukkan kredensial Super User untuk memperbarui data properti <?= h($project['short_name'] ?? '') ?>.</p>
        <?php endif; ?>

        <?php if ($flashError !== ''): ?>
          <div class="alert alert-error" role="alert"><?= h($flashError) ?></div>
        <?php endif; ?>
        <?php if ($flashSuccess !== ''): ?>
          <div class="alert alert-success" role="status"><?= h($flashSuccess) ?></div>
        <?php endif; ?>

        <form method="POST" action="admin.php" class="auth-form">
          <input type="hidden" name="csrf_token" value="<?= h($_SESSION['csrf_token']) ?>">
          <input type="hidden" name="action" value="<?= $needsFirstRunSetup ? 'setup_admin' : 'login' ?>">

          <div class="field-group">
            <label for="admin-username" class="field-label">Username Super User</label>
            <input type="text" id="admin-username" name="username" class="text-input" value="admin" required autocomplete="username">
          </div>

          <div class="field-group">
            <label for="admin-password" class="field-label">Kata Sandi</label>
            <input type="password" id="admin-password" name="password" class="text-input" required minlength="<?= $needsFirstRunSetup ? '8' : '1' ?>" autocomplete="<?= $needsFirstRunSetup ? 'new-password' : 'current-password' ?>" placeholder="<?= $needsFirstRunSetup ? 'Minimal 8 karakter' : 'Masukkan kata sandi' ?>">
          </div>

          <?php if ($needsFirstRunSetup): ?>
            <div class="field-group">
              <label for="admin-password-confirm" class="field-label">Konfirmasi Kata Sandi</label>
              <input type="password" id="admin-password-confirm" name="password_confirm" class="text-input" required minlength="8" autocomplete="new-password" placeholder="Ulangi kata sandi">
            </div>
          <?php endif; ?>

          <button type="submit" class="btn btn-primary btn-full">
            <?= $needsFirstRunSetup ? 'Simpan & Masuk Dashboard' : 'Masuk ke Dashboard' ?>
          </button>
        </form>
      </div>
    </main>
  <?php else: ?>
    <header class="site-header admin-header">
      <div class="container header-inner">
        <a href="admin.php" class="brand-wordmark">Admin · <?= h($project['short_name'] ?? 'Bumi Indah Lestari 2') ?></a>
        <nav class="primary-nav" aria-label="Menu admin">
          <a href="admin.php?tab=houses" class="nav-link <?= $activeTab === 'houses' ? 'is-current' : '' ?>">Tipe Rumah</a>
          <a href="admin.php?tab=units" class="nav-link <?= $activeTab === 'units' ? 'is-current' : '' ?>">Siteplan &amp; Unit</a>
          <a href="admin.php?tab=pricing" class="nav-link <?= $activeTab === 'pricing' ? 'is-current' : '' ?>">Biaya &amp; Promo</a>
          <a href="index.php" class="nav-link">Lihat Website Publik</a>
        </nav>
        <div class="header-action">
          <form method="POST" action="admin.php" class="inline-form">
            <input type="hidden" name="csrf_token" value="<?= h($_SESSION['csrf_token']) ?>">
            <input type="hidden" name="action" value="logout">
            <button type="submit" class="btn btn-outline btn-sm">Keluar</button>
          </form>
        </div>
      </div>
    </header>

    <main class="admin-main">
      <div class="container">
        <nav class="admin-mobile-tabs" aria-label="Navigasi admin seluler">
          <a href="admin.php?tab=houses" class="btn btn-sm <?= $activeTab === 'houses' ? 'btn-primary' : 'btn-outline' ?>">Tipe Rumah</a>
          <a href="admin.php?tab=units" class="btn btn-sm <?= $activeTab === 'units' ? 'btn-primary' : 'btn-outline' ?>">Siteplan &amp; Unit</a>
          <a href="admin.php?tab=pricing" class="btn btn-sm <?= $activeTab === 'pricing' ? 'btn-primary' : 'btn-outline' ?>">Biaya &amp; Promo</a>
          <a href="index.php" class="btn btn-sm btn-outline">Website Publik</a>
        </nav>
        <?php if ($storageMode === 'mysql'): ?>
          <div class="alert alert-success" role="status">
            Database MySQL aktif: <strong><?= h($dbConfig['dbname']) ?></strong> (<?= h($dbConfig['host']) ?>:<?= h($dbConfig['port']) ?>) — siap dikelola lewat phpMyAdmin.
          </div>
        <?php else: ?>
          <div class="alert alert-error" role="alert">
            MySQL belum terhubung (mode fallback <code>data.json</code>). Jalankan MySQL di XAMPP/Laragon lalu import <code>database.sql</code> ke phpMyAdmin.<?= $dbError ? ' Detail: ' . h($dbError) : '' ?>
          </div>
        <?php endif; ?>
        <?php if ($flashError !== ''): ?>
          <div class="alert alert-error" role="alert"><?= h($flashError) ?></div>
        <?php endif; ?>
        <?php if ($flashSuccess !== ''): ?>
          <div class="alert alert-success" role="status"><?= h($flashSuccess) ?></div>
        <?php endif; ?>

        <!-- Admin KPI Overview -->
        <section class="admin-kpi-grid" aria-label="Ringkasan inventori properti">
          <div class="kpi-cell">
            <span class="kpi-label">Tipe Rumah Aktif</span>
            <strong class="kpi-value tabular-nums"><?= count($houseTypes) ?> Tipe</strong>
            <span class="kpi-note">Tampil di etalase publik</span>
          </div>
          <div class="kpi-cell">
            <span class="kpi-label">Kavling Tersedia</span>
            <strong class="kpi-value tabular-nums text-emerald"><?= $countAvail ?> Unit</strong>
            <span class="kpi-note">Siap dipilih calon pembeli</span>
          </div>
          <div class="kpi-cell">
            <span class="kpi-label">Status Booked</span>
            <strong class="kpi-value tabular-nums"><?= $countBooked ?> Unit</strong>
            <span class="kpi-note">Menunggu proses BI Checking / Akad</span>
          </div>
          <div class="kpi-cell">
            <span class="kpi-label">Total All-In Saat Ini</span>
            <strong class="kpi-value tabular-nums"><?= formatRupiah((int) ($pricing['booking_fee'] ?? 0) + (int) ($pricing['dp_amount'] ?? 0) + (int) ($pricing['quality_upgrade_fee'] ?? 0)) ?></strong>
            <span class="kpi-note">Terjual: <?= $countSold ?> unit</span>
          </div>
        </section>

        <!-- TAB 1: HOUSE TYPES CRUD -->
        <?php if ($activeTab === 'houses'): ?>
          <section class="admin-section">
            <div class="admin-split-grid">
              <div class="admin-card">
                <h1 class="card-heading"><?= $editingHouse ? 'Edit Tipe Rumah' : 'Tambah Tipe Rumah / Cluster Baru' ?></h1>
                <p class="card-sub">Perubahan akan langsung memperbarui etalase dan tab perbandingan Before/After di halaman publik.</p>

                <form method="POST" action="admin.php?tab=houses" enctype="multipart/form-data" class="admin-form">
                  <input type="hidden" name="csrf_token" value="<?= h($_SESSION['csrf_token']) ?>">
                  <input type="hidden" name="action" value="save_house">
                  <input type="hidden" name="house_id" value="<?= h($editingHouse['id'] ?? '') ?>">

                  <div class="form-grid-2">
                    <div class="field-group">
                      <label for="h-name" class="field-label">Nama Tipe Rumah</label>
                      <input type="text" id="h-name" name="name" class="text-input" required value="<?= h($editingHouse['name'] ?? '') ?>" placeholder="Contoh: Tipe 30/60 Subsidi Siap Huni">
                    </div>
                    <div class="field-group">
                      <label for="h-cat" class="field-label">Kategori</label>
                      <input type="text" id="h-cat" name="category" class="text-input" value="<?= h($editingHouse['category'] ?? 'KPR Subsidi FLPP') ?>" placeholder="KPR Subsidi FLPP / Komersil">
                    </div>
                  </div>

                  <div class="field-group">
                    <label for="h-tagline" class="field-label">Deskripsi Singkat / Tagline</label>
                    <textarea id="h-tagline" name="tagline" class="text-input" rows="2" placeholder="Keunggulan utama tipe rumah ini..."><?= h($editingHouse['tagline'] ?? '') ?></textarea>
                  </div>

                  <div class="form-grid-3">
                    <div class="field-group">
                      <label for="h-lb" class="field-label">Luas Bangunan</label>
                      <input type="text" id="h-lb" name="building_area" class="text-input" value="<?= h($editingHouse['building_area'] ?? '30 m²') ?>">
                    </div>
                    <div class="field-group">
                      <label for="h-lt" class="field-label">Luas Tanah</label>
                      <input type="text" id="h-lt" name="land_area" class="text-input" value="<?= h($editingHouse['land_area'] ?? '60 m²') ?>">
                    </div>
                    <div class="field-group">
                      <label for="h-dim" class="field-label">Dimensi Kavling</label>
                      <input type="text" id="h-dim" name="dimensions" class="text-input" value="<?= h($editingHouse['dimensions'] ?? '6m × 10m') ?>">
                    </div>
                  </div>

                  <div class="form-grid-2">
                    <div class="field-group">
                      <label for="h-bed" class="field-label">Kamar Tidur</label>
                      <input type="number" id="h-bed" name="bedrooms" class="text-input" min="1" max="10" value="<?= (int) ($editingHouse['bedrooms'] ?? 2) ?>">
                    </div>
                    <div class="field-group">
                      <label for="h-bath" class="field-label">Kamar Mandi</label>
                      <input type="number" id="h-bath" name="bathrooms" class="text-input" min="1" max="10" value="<?= (int) ($editingHouse['bathrooms'] ?? 1) ?>">
                    </div>
                  </div>

                  <div class="form-grid-2">
                    <div class="field-group">
                      <label for="h-img-url" class="field-label">URL Foto Utama Fasad</label>
                      <input type="text" id="h-img-url" name="image_url" class="text-input" value="<?= h($editingHouse['image_url'] ?? '') ?>" placeholder="/src/assets/images/... atau https://...">
                    </div>
                    <div class="field-group">
                      <label for="h-img-file" class="field-label">Atau Unggah Foto Fasad (JPG/PNG/WebP)</label>
                      <input type="file" id="h-img-file" name="image_file" class="file-input" accept="image/jpeg,image/png,image/webp">
                    </div>
                  </div>

                  <div class="form-grid-2">
                    <div class="field-group">
                      <label for="h-before-url" class="field-label">URL Foto Sebelum Renovasi</label>
                      <input type="text" id="h-before-url" name="before_image_url" class="text-input" value="<?= h($editingHouse['before_image_url'] ?? '') ?>">
                    </div>
                    <div class="field-group">
                      <label for="h-after-url" class="field-label">URL Foto Sesudah (Siap Huni)</label>
                      <input type="text" id="h-after-url" name="after_image_url" class="text-input" value="<?= h($editingHouse['after_image_url'] ?? '') ?>">
                    </div>
                  </div>

                  <div class="form-grid-2">
                    <div class="field-group">
                      <label for="h-before-cap" class="field-label">Keterangan Sebelum Renovasi</label>
                      <textarea id="h-before-cap" name="before_caption" class="text-input" rows="2"><?= h($editingHouse['before_caption'] ?? '') ?></textarea>
                    </div>
                    <div class="field-group">
                      <label for="h-after-cap" class="field-label">Keterangan Sesudah (Siap Huni)</label>
                      <textarea id="h-after-cap" name="after_caption" class="text-input" rows="2"><?= h($editingHouse['after_caption'] ?? '') ?></textarea>
                    </div>
                  </div>

                  <div class="form-grid-2">
                    <div class="field-group">
                      <label for="h-specs" class="field-label">Spesifikasi Teknis (1 baris = 1 poin)</label>
                      <textarea id="h-specs" name="specs" class="text-input" rows="4"><?= h(implode("\n", $editingHouse['specs'] ?? [])) ?></textarea>
                    </div>
                    <div class="field-group">
                      <label for="h-benefits" class="field-label">Keuntungan Utama (1 baris = 1 poin)</label>
                      <textarea id="h-benefits" name="benefits" class="text-input" rows="4"><?= h(implode("\n", $editingHouse['benefits'] ?? [])) ?></textarea>
                    </div>
                  </div>

                  <div class="form-actions">
                    <button type="submit" class="btn btn-primary"><?= $editingHouse ? 'Simpan Perubahan Tipe' : 'Tambah Tipe Rumah' ?></button>
                    <?php if ($editingHouse): ?>
                      <a href="admin.php?tab=houses" class="btn btn-outline">Batal Edit</a>
                    <?php endif; ?>
                  </div>
                </form>
              </div>

              <div class="admin-card">
                <h2 class="card-heading">Daftar Tipe Rumah Aktif</h2>
                <p class="card-sub">Total <?= count($houseTypes) ?> tipe rumah ditampilkan di website publik.</p>

                <div class="admin-list">
                  <?php foreach ($houseTypes as $ht): ?>
                    <article class="admin-list-item">
                      <img src="<?= h($ht['image_url'] ?? '') ?>" alt="<?= h($ht['name'] ?? '') ?>" class="admin-thumb" referrerpolicy="no-referrer">
                      <div class="admin-item-body">
                        <span class="item-kicker"><?= h($ht['category'] ?? '') ?> · <?= h($ht['dimensions'] ?? '') ?></span>
                        <h3 class="item-title"><?= h($ht['name'] ?? '') ?></h3>
                        <p class="item-desc"><?= h($ht['tagline'] ?? '') ?></p>
                      </div>
                      <div class="admin-item-actions">
                        <a href="admin.php?tab=houses&amp;edit_house=<?= urlencode((string) ($ht['id'] ?? '')) ?>" class="btn btn-outline btn-sm">Edit</a>
                        <form method="POST" action="admin.php?tab=houses" class="inline-form" data-confirm-delete="Hapus tipe rumah <?= h($ht['name'] ?? '') ?>?">
                          <input type="hidden" name="csrf_token" value="<?= h($_SESSION['csrf_token']) ?>">
                          <input type="hidden" name="action" value="delete_house">
                          <input type="hidden" name="house_id" value="<?= h($ht['id'] ?? '') ?>">
                          <button type="submit" class="btn btn-danger btn-sm">Hapus</button>
                        </form>
                      </div>
                    </article>
                  <?php endforeach; ?>
                </div>
              </div>
            </div>
          </section>

        <!-- TAB 2: INTERACTIVE SITEPLAN UNIT MANAGER -->
        <?php elseif ($activeTab === 'units'): ?>
          <section class="admin-section">
            <div class="admin-split-grid">
              <div class="admin-card">
                <h1 class="card-heading"><?= $editingUnit ? 'Edit Data Kavling' : 'Tambah Kavling Siteplan Baru' ?></h1>
                <p class="card-sub">Tambahkan nomor blok &amp; unit baru, lalu ubah status ketersediaan langsung dari daftar di samping.</p>

                <form method="POST" action="admin.php?tab=units" class="admin-form">
                  <input type="hidden" name="csrf_token" value="<?= h($_SESSION['csrf_token']) ?>">
                  <input type="hidden" name="action" value="save_unit">
                  <input type="hidden" name="unit_id" value="<?= h($editingUnit['id'] ?? '') ?>">

                  <div class="form-grid-2">
                    <div class="field-group">
                      <label for="u-block" class="field-label">Nama Blok</label>
                      <input type="text" id="u-block" name="block" class="text-input" required value="<?= h($editingUnit['block'] ?? 'Blok A') ?>" placeholder="Blok A / Blok B / Blok C">
                    </div>
                    <div class="field-group">
                      <label for="u-number" class="field-label">Nomor Kavling</label>
                      <input type="text" id="u-number" name="number" class="text-input" required value="<?= h($editingUnit['number'] ?? '') ?>" placeholder="Contoh: A-06">
                    </div>
                  </div>

                  <div class="field-group">
                    <label for="u-type" class="field-label">Tipe Rumah</label>
                    <select id="u-type" name="house_type_id" class="text-input">
                      <?php foreach ($houseTypes as $ht): ?>
                        <option value="<?= h($ht['id'] ?? '') ?>" <?= (($editingUnit['house_type_id'] ?? '') === ($ht['id'] ?? '')) ? 'selected' : '' ?>>
                          <?= h($ht['name'] ?? '') ?>
                        </option>
                      <?php endforeach; ?>
                    </select>
                  </div>

                  <div class="form-grid-2">
                    <div class="field-group">
                      <label for="u-dim" class="field-label">Dimensi Tanah</label>
                      <input type="text" id="u-dim" name="dimensions" class="text-input" value="<?= h($editingUnit['dimensions'] ?? '6m × 10m') ?>">
                    </div>
                    <div class="field-group">
                      <label for="u-status" class="field-label">Status Ketersediaan</label>
                      <select id="u-status" name="status" class="text-input">
                        <?php foreach (['Available' => 'Available (Tersedia)', 'Booked' => 'Booked', 'Sold' => 'Sold (Terjual)'] as $val => $lbl): ?>
                          <option value="<?= $val ?>" <?= (($editingUnit['status'] ?? 'Available') === $val) ? 'selected' : '' ?>><?= $lbl ?></option>
                        <?php endforeach; ?>
                      </select>
                    </div>
                  </div>

                  <div class="field-group">
                    <label for="u-pos" class="field-label">Posisi &amp; Catatan Lokasi</label>
                    <input type="text" id="u-pos" name="position" class="text-input" value="<?= h($editingUnit['position'] ?? 'Hadap Timur · Jalan Utama 6m') ?>">
                  </div>

                  <div class="form-actions">
                    <button type="submit" class="btn btn-primary"><?= $editingUnit ? 'Simpan Perubahan Kavling' : 'Tambah Kavling ke Siteplan' ?></button>
                    <?php if ($editingUnit): ?>
                      <a href="admin.php?tab=units" class="btn btn-outline">Batal Edit</a>
                    <?php endif; ?>
                  </div>
                </form>
              </div>

              <div class="admin-card">
                <h2 class="card-heading">Manajer Status Kavling Live</h2>
                <p class="card-sub">Klik tombol status untuk langsung memperbarui peta siteplan publik secara real-time.</p>

                <div class="table-scroll">
                  <table class="admin-table">
                    <thead>
                      <tr>
                        <th>Kavling</th>
                        <th>Tipe &amp; Posisi</th>
                        <th>Status Live</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      <?php foreach ($units as $u): ?>
                        <?php $st = (string) ($u['status'] ?? 'Available'); ?>
                        <tr>
                          <td>
                            <strong class="tabular-nums"><?= h($u['number'] ?? '') ?></strong>
                            <div class="table-sub"><?= h($u['block'] ?? '') ?> · <?= h($u['dimensions'] ?? '') ?></div>
                          </td>
                          <td>
                            <div><?= h($u['house_type_name'] ?? '') ?></div>
                            <div class="table-sub"><?= h($u['position'] ?? '') ?></div>
                          </td>
                          <td>
                            <div class="status-toggle-group" role="group" aria-label="Ubah status kavling <?= h($u['number'] ?? '') ?>">
                              <?php foreach (['Available' => 'Tersedia', 'Booked' => 'Booked', 'Sold' => 'Terjual'] as $statusKey => $statusLabel): ?>
                                <form method="POST" action="admin.php?tab=units" class="inline-form">
                                  <input type="hidden" name="csrf_token" value="<?= h($_SESSION['csrf_token']) ?>">
                                  <input type="hidden" name="action" value="toggle_unit_status">
                                  <input type="hidden" name="unit_id" value="<?= h($u['id'] ?? '') ?>">
                                  <input type="hidden" name="status" value="<?= $statusKey ?>">
                                  <button type="submit" class="status-btn status-<?= strtolower($statusKey) ?> <?= $st === $statusKey ? 'is-active' : '' ?>">
                                    <?= $statusLabel ?>
                                  </button>
                                </form>
                              <?php endforeach; ?>
                            </div>
                          </td>
                          <td>
                            <div class="row-actions">
                              <a href="admin.php?tab=units&amp;edit_unit=<?= urlencode((string) ($u['id'] ?? '')) ?>" class="btn btn-outline btn-xs">Edit</a>
                              <form method="POST" action="admin.php?tab=units" class="inline-form" data-confirm-delete="Hapus kavling <?= h($u['number'] ?? '') ?>?">
                                <input type="hidden" name="csrf_token" value="<?= h($_SESSION['csrf_token']) ?>">
                                <input type="hidden" name="action" value="delete_unit">
                                <input type="hidden" name="unit_id" value="<?= h($u['id'] ?? '') ?>">
                                <button type="submit" class="btn btn-danger btn-xs">Hapus</button>
                              </form>
                            </div>
                          </td>
                        </tr>
                      <?php endforeach; ?>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

        <!-- TAB 3: DYNAMIC COST & PROMO EDITOR -->
        <?php else: ?>
          <section class="admin-section">
            <div class="admin-card admin-card-wide">
              <h1 class="card-heading">Editor Biaya, Promo &amp; Kontak WhatsApp</h1>
              <p class="card-sub">Perbarui nominal Booking Fee, DP, Biaya Peningkatan Mutu, tenor cicilan, dan nomor WhatsApp marketing tanpa menyentuh kode.</p>

              <form method="POST" action="admin.php?tab=pricing" class="admin-form">
                <input type="hidden" name="csrf_token" value="<?= h($_SESSION['csrf_token']) ?>">
                <input type="hidden" name="action" value="save_pricing_promo">

                <h2 class="sub-heading">Identitas Proyek &amp; WhatsApp Sales</h2>
                <div class="form-grid-2">
                  <div class="field-group">
                    <label for="p-name" class="field-label">Nama Proyek Utama</label>
                    <input type="text" id="p-name" name="project_name" class="text-input" required value="<?= h($project['name'] ?? '') ?>">
                  </div>
                  <div class="field-group">
                    <label for="p-short" class="field-label">Nama Singkat (Header &amp; Footer)</label>
                    <input type="text" id="p-short" name="short_name" class="text-input" required value="<?= h($project['short_name'] ?? '') ?>">
                  </div>
                </div>

                <div class="field-group">
                  <label for="p-tagline" class="field-label">Tagline Utama</label>
                  <input type="text" id="p-tagline" name="tagline" class="text-input" value="<?= h($project['tagline'] ?? '') ?>">
                </div>

                <div class="field-group">
                  <label for="p-hero-sub" class="field-label">Subjudul Hero</label>
                  <textarea id="p-hero-sub" name="hero_subtitle" class="text-input" rows="2"><?= h($project['hero_subtitle'] ?? '') ?></textarea>
                </div>

                <div class="form-grid-3">
                  <div class="field-group">
                    <label for="p-location" class="field-label">Alamat Lengkap Lokasi</label>
                    <input type="text" id="p-location" name="location" class="text-input" value="<?= h($project['location'] ?? '') ?>">
                  </div>
                  <div class="field-group">
                    <label for="p-wa" class="field-label">Nomor WhatsApp Marketing (Format 628...)</label>
                    <input type="text" id="p-wa" name="whatsapp_number" class="text-input tabular-nums" required value="<?= h($project['whatsapp_number'] ?? '') ?>">
                  </div>
                  <div class="field-group">
                    <label for="p-sales" class="field-label">Nama Tim / Sales Marketing</label>
                    <input type="text" id="p-sales" name="sales_name" class="text-input" value="<?= h($project['sales_name'] ?? '') ?>">
                  </div>
                </div>

                <div class="field-group">
                  <label for="p-hours" class="field-label">Jam Operasional Kantor Pemasaran</label>
                  <input type="text" id="p-hours" name="office_hours" class="text-input" value="<?= h($project['office_hours'] ?? '') ?>">
                </div>

                <hr class="hairline-divider">
                <h2 class="sub-heading">Rincian Biaya &amp; Parameter Simulasi KPR</h2>

                <div class="form-grid-3">
                  <div class="field-group">
                    <label for="c-booking" class="field-label">Booking Fee (Rp)</label>
                    <input type="number" id="c-booking" name="booking_fee" class="text-input tabular-nums" min="0" step="50000" value="<?= (int) ($pricing['booking_fee'] ?? 1850000) ?>">
                  </div>
                  <div class="field-group">
                    <label for="c-dp" class="field-label">Uang Muka / DP (Rp)</label>
                    <input type="number" id="c-dp" name="dp_amount" class="text-input tabular-nums" min="0" step="50000" value="<?= (int) ($pricing['dp_amount'] ?? 0) ?>">
                  </div>
                  <div class="field-group">
                    <label for="c-upgrade" class="field-label">Biaya Peningkatan Mutu (Rp)</label>
                    <input type="number" id="c-upgrade" name="quality_upgrade_fee" class="text-input tabular-nums" min="0" step="100000" value="<?= (int) ($pricing['quality_upgrade_fee'] ?? 15000000) ?>">
                  </div>
                </div>

                <div class="form-grid-3">
                  <div class="field-group">
                    <label for="c-max-months" class="field-label">Maksimal Cicilan Mutu (Bulan)</label>
                    <input type="number" id="c-max-months" name="installment_max_months" class="text-input tabular-nums" min="1" max="24" value="<?= (int) ($pricing['installment_max_months'] ?? 6) ?>">
                  </div>
                  <div class="field-group">
                    <label for="c-plafon" class="field-label">Plafon Harga KPR Subsidi (Rp)</label>
                    <input type="number" id="c-plafon" name="subsidi_ceiling_price" class="text-input tabular-nums" min="50000000" step="1000000" value="<?= (int) ($pricing['subsidi_ceiling_price'] ?? 185000000) ?>">
                  </div>
                  <div class="field-group">
                    <label for="c-rate" class="field-label">Bunga KPR Flat (% / Tahun)</label>
                    <input type="number" id="c-rate" name="kpr_interest_rate" class="text-input tabular-nums" min="1" max="20" step="0.1" value="<?= h((string) ($pricing['kpr_interest_rate'] ?? 5)) ?>">
                  </div>
                </div>

                <div class="field-group">
                  <label for="c-upgrade-note" class="field-label">Catatan Biaya Peningkatan Mutu</label>
                  <textarea id="c-upgrade-note" name="quality_upgrade_note" class="text-input" rows="2"><?= h($pricing['quality_upgrade_note'] ?? '') ?></textarea>
                </div>

                <div class="field-group">
                  <label for="c-upgrade-items" class="field-label">Daftar Item Termasuk Peningkatan Mutu (1 baris = 1 item)</label>
                  <textarea id="c-upgrade-items" name="quality_upgrade_items" class="text-input" rows="5"><?= h(implode("\n", $pricing['quality_upgrade_items'] ?? [])) ?></textarea>
                </div>

                <div class="form-actions">
                  <button type="submit" class="btn btn-primary">Simpan Pengaturan Biaya &amp; Promo</button>
                </div>
              </form>
            </div>
          </section>
        <?php endif; ?>
      </div>
    </main>

    <!-- Custom Accessible Confirmation Dialog (No window.confirm in iframe) -->
    <dialog class="confirm-dialog" id="admin-confirm-dialog" aria-labelledby="confirm-dialog-title">
      <div class="confirm-dialog-box">
        <h2 class="card-heading" id="confirm-dialog-title">Konfirmasi Hapus Data</h2>
        <p class="card-sub" id="confirm-dialog-message">Apakah Anda yakin ingin menghapus item ini?</p>
        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="confirm-cancel-btn">Batal</button>
          <button type="button" class="btn btn-danger" id="confirm-proceed-btn">Ya, Hapus</button>
        </div>
      </div>
    </dialog>
  <?php endif; ?>

  <script src="script.js" defer></script>
</body>
</html>
