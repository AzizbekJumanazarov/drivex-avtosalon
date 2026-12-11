<?php
/**
 * MySQL bazani o'rnatish: brauzerda  /install.php?key=drivex-2026  ni oching.
 * (kalit api/config.php dagi install_key bilan bir xil bo'lishi kerak)
 * O'rnatib bo'lgach, bu faylni serverdan o'chirib tashlang.
 */
declare(strict_types=1);
require __DIR__ . '/api/db.php';
require __DIR__ . '/database/installer.php';

header('Content-Type: text/html; charset=utf-8');
$cfg = config();

function page(string $title, string $msg, bool $ok): void
{
    $color = $ok ? '#1f8a4c' : '#c0392b';
    echo "<!doctype html><meta charset='utf-8'><title>O'rnatish</title>
    <body style='font-family:system-ui;background:#0e1116;color:#f4f2ee;display:grid;place-items:center;min-height:100vh;margin:0'>
    <div style='max-width:520px;padding:32px;border-radius:16px;background:#171b22;border:1px solid #2a2f38'>
    <h1 style='margin:0 0 12px;font-size:22px;color:$color'>$title</h1><p style='line-height:1.6;margin:0'>$msg</p></div></body>";
    exit;
}

if (!hash_equals((string)$cfg['install_key'], (string)($_GET['key'] ?? ''))) {
    page('Kalit kerak', "Manzilga <code>?key=...</code> qo'shing. Kalit <code>api/config.php</code> faylidagi <code>install_key</code>.", false);
}

try {
    $pdo = db();
    install_database($pdo, $cfg['db']['driver']);
    page('Tayyor!', "Jadvallar yaratildi va demo ma'lumotlar yozildi.<br><br>Admin panel: <a style='color:#ff6a3d' href='admin/'>/admin</a><br>Login: <b>admin</b>, parol: <b>admin123</b><br><br><b>Muhim:</b> endi <code>install.php</code> faylini serverdan o'chiring va admin parolini almashtiring.", true);
} catch (Throwable $e) {
    page('Xatolik', "Bazaga ulanib bo'lmadi. <code>api/config.php</code> dagi ma'lumotlarni tekshiring.<br><br><small>" . htmlspecialchars($e->getMessage()) . '</small>', false);
}
