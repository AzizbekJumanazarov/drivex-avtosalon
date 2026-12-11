<?php
/**
 * GET /api/cars.php            — mashinalar ro'yxati (filtr, saralash, sahifalash)
 * GET /api/cars.php?id=5       — bitta mashina + o'xshash mashinalar
 *
 * Filtrlar: brand, body, fuel, transmission, condition, min_price, max_price,
 *           min_year, max_year, q, featured, ids (1,2,3), include_sold
 * Saralash: sort = newest | price_asc | price_desc | year_desc | mileage_asc
 */
require __DIR__ . '/_bootstrap.php';

if (method() !== 'GET') {
    fail('Faqat GET so\'rov', 405);
}
$pdo = db();
$q = $_GET;

// ---- Bitta mashina ----
if (isset($q['id'])) {
    $id = (int)$q['id'];
    $st = $pdo->prepare(CAR_SELECT . ' WHERE c.id = ?');
    $st->execute([$id]);
    $car = $st->fetch();
    if (!$car) {
        fail('Mashina topilmadi', 404);
    }
    $st = $pdo->prepare(CAR_SELECT . " WHERE c.body = ? AND c.id <> ? AND c.status <> 'sotilgan' ORDER BY ABS(c.price - ?) LIMIT 4");
    $st->execute([$car['body'], $id, $car['price']]);
    json_out(['ok' => true, 'item' => car_row($car), 'similar' => array_map('car_row', $st->fetchAll())]);
}

// ---- Ro'yxat ----
$where = [];
$args = [];

if (!empty($q['brand'])) {
    if (is_numeric($q['brand'])) {
        $where[] = 'c.brand_id = ?';
        $args[] = (int)$q['brand'];
    } else {
        $where[] = 'LOWER(b.name) = LOWER(?)';
        $args[] = (string)$q['brand'];
    }
}
$enumFilters = ['body' => BODIES, 'fuel' => FUELS, 'transmission' => TRANSMISSIONS, 'condition' => CONDITIONS];
foreach ($enumFilters as $key => $allowed) {
    if (!empty($q[$key]) && in_array($q[$key], $allowed, true)) {
        $col = $key === 'condition' ? 'condition_type' : $key;
        $where[] = "c.$col = ?";
        $args[] = $q[$key];
    }
}
$ranges = ['min_price' => 'c.price >= ?', 'max_price' => 'c.price <= ?', 'min_year' => 'c.year >= ?', 'max_year' => 'c.year <= ?'];
foreach ($ranges as $key => $expr) {
    $v = int_in($q, $key);
    if ($v !== null && $v > 0) {
        $where[] = $expr;
        $args[] = $v;
    }
}
if (!empty($q['q'])) {
    $where[] = '(LOWER(c.model) LIKE ? OR LOWER(b.name) LIKE ?)';
    $like = '%' . mb_strtolower(trim((string)$q['q'])) . '%';
    $args[] = $like;
    $args[] = $like;
}
if (!empty($q['featured'])) {
    $where[] = 'c.featured = 1';
}
if (!empty($q['ids'])) {
    $ids = array_values(array_filter(array_map('intval', explode(',', (string)$q['ids']))));
    if (!$ids) {
        json_out(['ok' => true, 'total' => 0, 'items' => []]);
    }
    $where[] = 'c.id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')';
    $args = array_merge($args, $ids);
}
if (empty($q['include_sold']) && empty($q['ids'])) {
    $where[] = "c.status <> 'sotilgan'";
}

$sorts = [
    'newest'      => 'c.created_at DESC, c.id DESC',
    'price_asc'   => 'c.price ASC',
    'price_desc'  => 'c.price DESC',
    'year_desc'   => 'c.year DESC, c.price DESC',
    'mileage_asc' => 'c.mileage ASC, c.price ASC',
];
$order = $sorts[$q['sort'] ?? 'newest'] ?? $sorts['newest'];
$limit = max(1, min(60, int_in($q, 'limit', 12)));
$offset = max(0, int_in($q, 'offset', 0));

$whereSql = $where ? ' WHERE ' . implode(' AND ', $where) : '';

$st = $pdo->prepare('SELECT COUNT(*) FROM cars c JOIN brands b ON b.id = c.brand_id' . $whereSql);
$st->execute($args);
$total = (int)$st->fetchColumn();

$st = $pdo->prepare(CAR_SELECT . $whereSql . " ORDER BY $order LIMIT $limit OFFSET $offset");
$st->execute($args);

json_out(['ok' => true, 'total' => $total, 'items' => array_map('car_row', $st->fetchAll())]);
