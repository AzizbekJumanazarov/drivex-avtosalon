<?php
/**
 * Admin: brendlar.
 * POST {action:"save", id?, name, country}
 * POST {action:"delete", id}   — faqat mashinasi yo'q brendni o'chirish mumkin
 */
require __DIR__ . '/../_bootstrap.php';
require_admin();
$pdo = db();

if (method() === 'GET') {
    json_out(['ok' => true, 'items' => $pdo->query('SELECT id, name, country FROM brands ORDER BY name')->fetchAll()]);
}

$in = body();
$action = $in['action'] ?? '';
$id = int_in($in, 'id');

if ($action === 'save') {
    $name = str_in($in, 'name', 60);
    $country = str_in($in, 'country', 60);
    if (mb_strlen($name) < 2) {
        fail('Brend nomini kiriting', 422, ['fields' => ['name' => 'Brend nomini kiriting']]);
    }
    $st = $pdo->prepare('SELECT id FROM brands WHERE LOWER(name) = LOWER(?) AND id <> ?');
    $st->execute([$name, $id ?: 0]);
    if ($st->fetch()) {
        fail('Bunday brend allaqachon bor', 422, ['fields' => ['name' => 'Bunday brend allaqachon bor']]);
    }
    if ($id) {
        $pdo->prepare('UPDATE brands SET name = ?, country = ? WHERE id = ?')->execute([$name, $country, $id]);
    } else {
        $pdo->prepare('INSERT INTO brands (name, country) VALUES (?, ?)')->execute([$name, $country]);
        $id = (int)$pdo->lastInsertId();
    }
    json_out(['ok' => true, 'item' => ['id' => $id, 'name' => $name, 'country' => $country]]);
}

if ($action === 'delete') {
    $st = $pdo->prepare('SELECT COUNT(*) FROM cars WHERE brand_id = ?');
    $st->execute([$id]);
    if ((int)$st->fetchColumn() > 0) {
        fail("Bu brendda mashinalar bor. Avval ularni o'chiring.");
    }
    $pdo->prepare('DELETE FROM brands WHERE id = ?')->execute([$id]);
    json_out(['ok' => true]);
}
fail('Noma\'lum amal');
