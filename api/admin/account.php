<?php
/** POST /api/admin/account.php {current_password, new_password} — admin parolini almashtirish */
require __DIR__ . '/../_bootstrap.php';
$admin = require_admin();

if (method() !== 'POST') {
    fail('Faqat POST so\'rov', 405);
}
$in = body();
$current = (string)($in['current_password'] ?? '');
$new = (string)($in['new_password'] ?? '');

$st = db()->prepare('SELECT password_hash FROM users WHERE id = ?');
$st->execute([$admin['id']]);
$hash = $st->fetchColumn();
if (!$hash || !password_verify($current, $hash)) {
    fail("Joriy parol noto'g'ri", 422, ['fields' => ['current_password' => "Joriy parol noto'g'ri"]]);
}
if (strlen($new) < 8) {
    fail("Yangi parol kamida 8 belgidan iborat bo'lsin", 422, ['fields' => ['new_password' => 'Kamida 8 belgi']]);
}
db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), $admin['id']]);
json_out(['ok' => true]);
