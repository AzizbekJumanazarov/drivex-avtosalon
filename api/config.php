<?php
/**
 * DriveX Avtosalon — sozlamalar.
 *
 * Ma'lumotlar bazasi uchun ikki variant bor:
 *   1) 'sqlite' — hech narsa sozlash shart emas. Birinchi so'rovda baza
 *      avtomatik yaratiladi va demo ma'lumotlar bilan to'ldiriladi.
 *   2) 'mysql'  — hostingda MySQL baza yarating, quyidagi maydonlarni
 *      to'ldiring va database/avtosalon.sql faylini phpMyAdmin orqali
 *      import qiling (yoki brauzerda /install.php ni oching).
 */
return [
    'db' => [
        'driver'      => 'sqlite',          // 'sqlite' yoki 'mysql'
        'sqlite_path' => __DIR__ . '/../database/data/avtosalon.sqlite',

        'host'    => 'localhost',
        'port'    => 3306,
        'name'    => 'avtosalon',
        'user'    => 'root',
        'pass'    => '',
        'charset' => 'utf8mb4',
    ],

    // Admin rasm yuklaganda fayllar shu papkaga tushadi
    'upload_dir' => __DIR__ . '/../uploads/cars',
    'upload_url' => 'uploads/cars',
    'upload_max_mb' => 5,

    // install.php ni ishga tushirish uchun kalit: /install.php?key=...
    'install_key' => 'drivex-2026',

    // Sana va vaqt shu zona bo'yicha yoziladi
    'timezone' => 'Asia/Tashkent',

    // Ishlab chiqishda true qiling — xato matnlari ko'rinadi
    'debug' => false,
];
