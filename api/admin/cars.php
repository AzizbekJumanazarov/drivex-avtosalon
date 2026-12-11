<?php
/**
 * Admin: mashinalarni boshqarish.
 * GET  /api/admin/cars.php                         — barcha mashinalar (sotilganlari ham)
 * POST /api/admin/cars.php {action:"save", ...}    — qo'shish (id yo'q) yoki tahrirlash (id bor)
 * POST /api/admin/cars.php {action:"delete", id}   — o'chirish
 */
require __DIR__ . '/../_bootstrap.php';
require_admin();
$pdo = db();

if (method() === 'GET') {
    $rows = $pdo->query(CAR_SELECT . ' ORDER BY c.created_at DESC, c.id DESC')->fetchAll();
    json_out(['ok' => true, 'items' => array_map('car_row', $rows)]);
}
if (method() !== 'POST') {
    fail('Ruxsat etilmagan so\'rov', 405);
}

$in = body();
$action = $in['action'] ?? '';

if ($action === 'delete') {
    $id = int_in($in, 'id');
    $st = $pdo->prepare('SELECT image FROM cars WHERE id = ?');
    $st->execute([$id]);
    $img = $st->fetchColumn();
    if ($img === false) {
        fail('Mashina topilmadi', 404);
    }
    $pdo->prepare('UPDATE requests SET car_id = NULL WHERE car_id = ?')->execute([$id]);
    $pdo->prepare('DELETE FROM cars WHERE id = ?')->execute([$id]);
    // Yuklangan rasmni ham o'chiramiz (demo SVG larga tegmaymiz)
    if (is_string($img) && strpos($img, 'uploads/cars/') === 0) {
        $file = config()['upload_dir'] . '/' . basename($img);
        if (is_file($file)) {
            @unlink($file);
        }
    }
    json_out(['ok' => true]);
}

if ($action !== 'save') {
    fail('Noma\'lum amal');
}

// ---- Validatsiya ----
$id = int_in($in, 'id');
$data = [
    'brand_id'       => int_in($in, 'brand_id'),
    'model'          => str_in($in, 'model', 80),
    'year'           => int_in($in, 'year'),
    'price'          => int_in($in, 'price'),
    'mileage'        => int_in($in, 'mileage', 0),
    'fuel'           => str_in($in, 'fuel', 20),
    'transmission'   => str_in($in, 'transmission', 20),
    'body'           => str_in($in, 'body', 20),
    'color'          => str_in($in, 'color', 40),
    'color_hex'      => str_in($in, 'color_hex', 9),
    'engine'         => str_in($in, 'engine', 40),
    'power'          => int_in($in, 'power', 0),
    'condition_type' => str_in($in, 'condition_type', 20),
    'status'         => str_in($in, 'status', 20),
    'featured'       => !empty($in['featured']) ? 1 : 0,
    'image'          => str_in($in, 'image', 255),
    'description'    => str_in($in, 'description', 3000),
];

$e = [];
$st = $pdo->prepare('SELECT id FROM brands WHERE id = ?');
$st->execute([$data['brand_id']]);
if (!$st->fetch()) $e['brand_id'] = 'Brendni tanlang';
if (mb_strlen($data['model']) < 1) $e['model'] = 'Model nomini kiriting';
$maxYear = (int)date('Y') + 1;
if (!$data['year'] || $data['year'] < 1980 || $data['year'] > $maxYear) $e['year'] = "Yil 1980–$maxYear oralig'ida bo'lsin";
if (!$data['price'] || $data['price'] < 1000000) $e['price'] = "Narxni so'mda kiriting";
if ($data['mileage'] < 0) $e['mileage'] = "Yurgan masofa manfiy bo'lmaydi";
if (!in_array($data['fuel'], FUELS, true)) $e['fuel'] = "Yoqilg'i turini tanlang";
if (!in_array($data['transmission'], TRANSMISSIONS, true)) $e['transmission'] = 'Uzatmalar qutisini tanlang';
if (!in_array($data['body'], BODIES, true)) $e['body'] = 'Kuzov turini tanlang';
if (!in_array($data['condition_type'], CONDITIONS, true)) $e['condition_type'] = 'Holatini tanlang';
if (!in_array($data['status'], CAR_STATUSES, true)) $e['status'] = 'Statusni tanlang';
if ($data['color_hex'] !== '' && !preg_match('/^#[0-9a-fA-F]{6}$/', $data['color_hex'])) $e['color_hex'] = "Rang kodi #RRGGBB ko'rinishida";
if ($data['image'] !== '' && !preg_match('#^(assets/img/cars|uploads/cars)/[\w.\-]+$#', $data['image'])) $e['image'] = "Rasm manzili noto'g'ri";
if ($e) {
    fail("Ma'lumotlarni tekshiring", 422, ['fields' => $e]);
}
if ($data['color_hex'] === '') $data['color_hex'] = '#9aa0a6';
if ($data['image'] === '') $data['image'] = 'assets/img/cars/placeholder.svg';

$cols = array_keys($data);
if ($id) {
    $st = $pdo->prepare('SELECT id FROM cars WHERE id = ?');
    $st->execute([$id]);
    if (!$st->fetch()) fail('Mashina topilmadi', 404);
    $set = implode(', ', array_map(function ($c) { return "$c = ?"; }, $cols));
    $pdo->prepare("UPDATE cars SET $set WHERE id = ?")->execute(array_merge(array_values($data), [$id]));
} else {
    $data['created_at'] = now();
    $cols = array_keys($data);
    $ph = implode(', ', array_fill(0, count($cols), '?'));
    $pdo->prepare('INSERT INTO cars (' . implode(', ', $cols) . ") VALUES ($ph)")->execute(array_values($data));
    $id = (int)$pdo->lastInsertId();
}

$st = $pdo->prepare(CAR_SELECT . ' WHERE c.id = ?');
$st->execute([$id]);
json_out(['ok' => true, 'item' => car_row($st->fetch())]);
