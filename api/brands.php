<?php
/** GET /api/brands.php — brendlar va har biridagi sotuvdagi mashinalar soni */
require __DIR__ . '/_bootstrap.php';

$rows = db()->query("SELECT b.id, b.name, b.country,
        SUM(CASE WHEN c.id IS NOT NULL AND c.status <> 'sotilgan' THEN 1 ELSE 0 END) AS cars_count,
        MIN(CASE WHEN c.status <> 'sotilgan' THEN c.price END) AS min_price
    FROM brands b LEFT JOIN cars c ON c.brand_id = b.id
    GROUP BY b.id, b.name, b.country ORDER BY b.name")->fetchAll();

foreach ($rows as &$r) {
    $r['id'] = (int)$r['id'];
    $r['cars_count'] = (int)$r['cars_count'];
    $r['min_price'] = $r['min_price'] !== null ? (int)$r['min_price'] : null;
}
json_out(['ok' => true, 'items' => $rows]);
