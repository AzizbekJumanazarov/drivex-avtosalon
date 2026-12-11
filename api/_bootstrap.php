<?php
/** Har bir API fayli boshida ulanadigan umumiy qism: sarlavhalar, sessiya, yordamchi funksiyalar. */
declare(strict_types=1);

require __DIR__ . '/db.php';

// mbstring kengaytmasi o'chirilgan hostinglar uchun zaxira
if (!function_exists('mb_substr')) {
    function mb_substr($s, $start, $len = null) { return $len === null ? substr($s, $start) : substr($s, $start, $len); }
    function mb_strlen($s) { return strlen(utf8_decode($s)); }
    function mb_strtolower($s) { return strtolower($s); }
}

if (!empty(config()['debug'])) {
    ini_set('display_errors', '1');
    error_reporting(E_ALL);
} else {
    ini_set('display_errors', '0');
}

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

if (session_status() === PHP_SESSION_NONE) {
    $secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure'   => $secure,
    ]);
    session_name('drivex_sid');
    session_start();
}

set_exception_handler(function (Throwable $e) {
    $msg = !empty(config()['debug']) ? $e->getMessage() : 'Serverda xatolik yuz berdi';
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $msg], JSON_UNESCAPED_UNICODE);
});

/** JSON javob qaytarib, ishni tugatadi */
function json_out(array $data, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $msg, int $code = 400, array $extra = []): void
{
    json_out(['ok' => false, 'error' => $msg] + $extra, $code);
}

function method(): string
{
    return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
}

/** So'rov tanasi: JSON yoki oddiy forma */
function body(): array
{
    static $b = null;
    if ($b !== null) {
        return $b;
    }
    $raw = file_get_contents('php://input');
    $json = json_decode($raw ?: '', true);
    $b = is_array($json) ? $json : $_POST;
    return $b;
}

function str_in(array $src, string $key, int $max = 255): string
{
    $v = isset($src[$key]) ? trim((string)$src[$key]) : '';
    return mb_substr($v, 0, $max);
}

function int_in(array $src, string $key, ?int $default = null): ?int
{
    if (!isset($src[$key]) || $src[$key] === '' || !is_numeric($src[$key])) {
        return $default;
    }
    return (int)$src[$key];
}

function now(): string
{
    return date('Y-m-d H:i:s');
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
    }
    return $_SESSION['csrf'];
}

/** Admin huquqini tekshiradi. GET dan boshqa so'rovlarda CSRF token ham tekshiriladi. */
function require_admin(): array
{
    if (empty($_SESSION['admin'])) {
        fail('Avtorizatsiya talab qilinadi', 401);
    }
    if (method() !== 'GET') {
        $t = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (!is_string($t) || !hash_equals(csrf_token(), $t)) {
            fail("Xavfsizlik tokeni noto'g'ri. Sahifani yangilang.", 403);
        }
    }
    return $_SESSION['admin'];
}

/** Ruxsat etilgan qiymatlar ro'yxati (frontend bilan bir xil) */
const FUELS         = ['benzin', 'dizel', 'gibrid', 'elektr', 'gaz'];
const TRANSMISSIONS = ['avtomat', 'mexanika'];
const BODIES        = ['sedan', 'krossover', 'hetchbek', 'miniven', 'pikap'];
const CONDITIONS    = ['yangi', 'ishlatilgan'];
const CAR_STATUSES  = ['sotuvda', 'bron', 'sotilgan'];
const REQ_TYPES     = ['test_drive', 'credit', 'contact'];
const REQ_STATUSES  = ['yangi', 'jarayonda', 'yakunlandi'];

/** Mashina qatorini frontend uchun tayyorlaydi (raqamlarni int qiladi) */
function car_row(array $r): array
{
    foreach (['id', 'brand_id', 'year', 'price', 'mileage', 'power', 'featured'] as $k) {
        if (isset($r[$k])) {
            $r[$k] = (int)$r[$k];
        }
    }
    return $r;
}

const CAR_SELECT = 'SELECT c.*, b.name AS brand, b.country AS brand_country FROM cars c JOIN brands b ON b.id = c.brand_id';
