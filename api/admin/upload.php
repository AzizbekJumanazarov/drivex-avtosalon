<?php
/** POST /api/admin/upload.php (multipart, maydon: image) — mashina rasmini yuklash */
require __DIR__ . '/../_bootstrap.php';
require_admin();

if (method() !== 'POST') {
    fail('Faqat POST so\'rov', 405);
}
$f = $_FILES['image'] ?? null;
if (!$f || !is_array($f) || $f['error'] !== UPLOAD_ERR_OK) {
    fail('Rasm yuklanmadi. Fayl hajmini tekshiring.');
}
$maxBytes = (int)config()['upload_max_mb'] * 1024 * 1024;
if ($f['size'] > $maxBytes) {
    fail('Rasm hajmi ' . config()['upload_max_mb'] . ' MB dan oshmasin');
}

// Fayl turini kengaytma bo'yicha emas, mazmuni bo'yicha tekshiramiz
$info = @getimagesize($f['tmp_name']);
$allowed = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp'];
if (!$info || !isset($allowed[$info[2]])) {
    fail('Faqat JPG, PNG yoki WEBP rasm yuklash mumkin');
}

$dir = config()['upload_dir'];
if (!is_dir($dir)) {
    mkdir($dir, 0775, true);
}
$name = date('Ymd') . '-' . bin2hex(random_bytes(6)) . '.' . $allowed[$info[2]];
if (!move_uploaded_file($f['tmp_name'], $dir . '/' . $name)) {
    fail('Faylni saqlab bo\'lmadi. uploads/ papkasiga yozish huquqini tekshiring.', 500);
}
json_out(['ok' => true, 'path' => config()['upload_url'] . '/' . $name], 201);
