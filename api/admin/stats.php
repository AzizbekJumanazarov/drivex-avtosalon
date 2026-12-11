<?php
/** GET /api/admin/stats.php — boshqaruv paneli uchun statistika */
require __DIR__ . '/../_bootstrap.php';
require_admin();
$pdo = db();

$one = function (string $sql) use ($pdo) {
    return (int)$pdo->query($sql)->fetchColumn();
};

$byStatus = [];
foreach ($pdo->query('SELECT status, COUNT(*) AS n FROM cars GROUP BY status') as $r) {
    $byStatus[$r['status']] = (int)$r['n'];
}
$reqByType = [];
foreach ($pdo->query('SELECT type, COUNT(*) AS n FROM requests GROUP BY type') as $r) {
    $reqByType[$r['type']] = (int)$r['n'];
}
$byBrand = $pdo->query("SELECT b.name, COUNT(c.id) AS n FROM brands b
    LEFT JOIN cars c ON c.brand_id = b.id AND c.status <> 'sotilgan'
    GROUP BY b.id, b.name ORDER BY n DESC, b.name")->fetchAll();
foreach ($byBrand as &$b) {
    $b['n'] = (int)$b['n'];
}
unset($b);

$recent = $pdo->query("SELECT r.id, r.type, r.name, r.phone, r.status, r.created_at, c.model AS car_model, b.name AS car_brand
    FROM requests r LEFT JOIN cars c ON c.id = r.car_id LEFT JOIN brands b ON b.id = c.brand_id
    ORDER BY r.created_at DESC, r.id DESC LIMIT 6")->fetchAll();

json_out([
    'ok' => true,
    'cars_total'      => $one('SELECT COUNT(*) FROM cars'),
    'cars_by_status'  => $byStatus,
    'stock_value'     => $one("SELECT COALESCE(SUM(price),0) FROM cars WHERE status <> 'sotilgan'"),
    'requests_total'  => $one('SELECT COUNT(*) FROM requests'),
    'requests_new'    => $one("SELECT COUNT(*) FROM requests WHERE status = 'yangi'"),
    'requests_by_type'=> $reqByType,
    'cars_by_brand'   => $byBrand,
    'recent_requests' => $recent,
]);
