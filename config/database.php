<?php
/**
 * Konfigurasi koneksi PDO MySQL untuk phpMyAdmin (XAMPP / Laragon / Hosting PHP).
 * Otomatis membaca variabel dari .env atau environment server, dengan default lokal XAMPP/Laragon.
 */

declare(strict_types=1);

/**
 * Memuat pasangan KEY=VALUE dari file .env bila belum diset oleh server.
 */
function loadLocalEnvFile(string $envPath): void
{
    static $loaded = false;
    if ($loaded || !is_file($envPath) || !is_readable($envPath)) {
        $loaded = true;
        return;
    }
    $loaded = true;

    $lines = @file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!is_array($lines)) {
        return;
    }

    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || strpos($trimmed, '#') === 0 || strpos($trimmed, '=') === false) {
            continue;
        }
        [$key, $val] = explode('=', $trimmed, 2);
        $key = trim($key);
        $val = trim($val);
        if ($key === '') {
            continue;
        }
        if (
            (substr($val, 0, 1) === '"' && substr($val, -1) === '"')
            || (substr($val, 0, 1) === "'" && substr($val, -1) === "'")
        ) {
            $val = substr($val, 1, -1);
        }
        if (getenv($key) === false && !array_key_exists($key, $_ENV)) {
            $_ENV[$key] = $val;
            @putenv("{$key}={$val}");
        }
    }
}

/**
 * Mengambil konfigurasi database MySQL aktif.
 */
function getDatabaseConfig(): array
{
    loadLocalEnvFile(dirname(__DIR__) . '/.env');

    $env = static function (string $key, string $default): string {
        $v = getenv($key);
        if ($v === false && isset($_ENV[$key])) {
            $v = (string) $_ENV[$key];
        }
        if ($v === false) {
            return $default;
        }
        $trimmed = trim((string) $v);
        return $trimmed !== '' ? $trimmed : $default;
    };

    $pass = getenv('DB_PASS');
    if ($pass === false && isset($_ENV['DB_PASS'])) {
        $pass = (string) $_ENV['DB_PASS'];
    }

    return [
        'host' => $env('DB_HOST', '127.0.0.1'),
        'port' => $env('DB_PORT', '3306'),
        'dbname' => preg_replace('/[^a-zA-Z0-9_]/', '', $env('DB_NAME', 'bumi_indah_lestari_2')) ?: 'bumi_indah_lestari_2',
        'username' => $env('DB_USER', 'root'),
        'password' => $pass === false ? '' : (string) $pass,
        'charset' => 'utf8mb4',
    ];
}

/**
 * Membuka koneksi PDO ke MySQL dan otomatis membuat database bila belum ada.
 * Mengembalikan null (tanpa fatal error) jika MySQL sedang mati/belum aktif.
 */
function getDbConnection(?string &$errorMessage = null): ?PDO
{
    static $cachedPdo = false;
    static $cachedError = null;

    if ($cachedPdo !== false) {
        $errorMessage = $cachedError;
        return $cachedPdo instanceof PDO ? $cachedPdo : null;
    }

    if (!class_exists('PDO') || !in_array('mysql', PDO::getAvailableDrivers(), true)) {
        $cachedPdo = null;
        $cachedError = 'Ekstensi PHP pdo_mysql belum aktif.';
        $errorMessage = $cachedError;
        return null;
    }

    $cfg = getDatabaseConfig();
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_TIMEOUT => 3,
    ];

    try {
        $dsn = sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=%s',
            $cfg['host'],
            $cfg['port'],
            $cfg['dbname'],
            $cfg['charset']
        );
        $pdo = new PDO($dsn, $cfg['username'], $cfg['password'], $options);
        $cachedPdo = $pdo;
        $cachedError = null;
        $errorMessage = null;
        return $pdo;
    } catch (PDOException $e) {
        // Error 1049: Database belum dibuat -> buat otomatis lalu konek ulang
        $mysqlCode = (int) ($e->errorInfo[1] ?? 0);
        if ($mysqlCode === 1049 || stripos($e->getMessage(), 'Unknown database') !== false) {
            try {
                $baseDsn = sprintf('mysql:host=%s;port=%s;charset=%s', $cfg['host'], $cfg['port'], $cfg['charset']);
                $basePdo = new PDO($baseDsn, $cfg['username'], $cfg['password'], $options);
                $dbName = $cfg['dbname'];
                $basePdo->exec(
                    "CREATE DATABASE IF NOT EXISTS `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
                );
                $basePdo->exec("USE `{$dbName}`");
                $cachedPdo = $basePdo;
                $cachedError = null;
                $errorMessage = null;
                return $basePdo;
            } catch (PDOException $inner) {
                $cachedPdo = null;
                $cachedError = $inner->getMessage();
                $errorMessage = $cachedError;
                return null;
            }
        }

        $cachedPdo = null;
        $cachedError = $e->getMessage();
        $errorMessage = $cachedError;
        return null;
    }
}
