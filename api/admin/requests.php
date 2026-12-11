<?php
/**
 * Admin: mijoz arizalari.
 * GET  /api/admin/requests.php?type=&status=          — ro'yxat
 * POST /api/admin/requests.php {action:"status", id, status}
 * POST /api/admin/requests.php {action:"delete", id}
 */
require __DIR__ . '/../_bootstrap.php';
require_admin();
$pdo = db();

if (method() === 'GET') {
    $where = [];
    $args = [];
    if (!empty($_GET['type']) && in_array($_GET['type'], REQ_TYPES, true)) {
        $where[] = 'r.type = ?';
        $args[] = $_GET['type'];
    }
    if (!empty($_GET['status']) && in_array($_GET['status'], REQ_STATUSES, true)) {
        $where[] = 'r.status = ?';
        $args[] = $_GET['status'];
    }
    $sql = "SELECT r.*, c.model AS car_model, b.name AS car_brand
            FROM requests r
            LEFT JOIN cars c ON c.id = r.car_id
            LEFT JOIN brands b ON b.id = c.brand_id"
        . ($where ? ' WHERE ' . implode(' AND ', $where) : '')
        . ' ORDER BY r.created_at DESC, r.id DESC LIMIT 500';
    $st = $pdo->prepare($sql);
    $st->execute($args);
    $rows = $st->fetchAll();
    foreach ($rows as &$r) {
        $r['id'] = (int)$r['id'];
        $r['car_id'] = $r['car_id'] !== null ? (int)$r['car_id'] : null;
    }
    json_out(['ok' => true, 'items' => $rows]);
}

$in = body();
$id = int_in($in, 'id');
$action = $in['action'] ?? '';

if ($action === 'status') {
    $status = (string)($in['status'] ?? '');
    if (!in_array($status, REQ_STATUSES, true)) {
        fail("Status noto'g'ri");
    }
    $st = $pdo->prepare('UPDATE requests SET status = ? WHERE id = ?');
    $st->execute([$status, $id]);
    json_out(['ok' => true]);
}
if ($action === 'delete') {
    $pdo->prepare('DELETE FROM requests WHERE id = ?')->execute([$id]);
    json_out(['ok' => true]);
}
fail('Noma\'lum amal');
