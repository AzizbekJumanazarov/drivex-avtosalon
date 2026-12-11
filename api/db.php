<?php
/** Ma'lumotlar bazasiga ulanish (PDO). MySQL va SQLite qo'llab-quvvatlanadi. */

function config(): array
{
    static $c = null;
    if ($c === null) {
        $c = require __DIR__ . '/config.php';
        date_default_timezone_set($c['timezone'] ?? 'Asia/Tashkent');
    }
    return $c;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }
    $c = config()['db'];
    $opts = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    if ($c['driver'] === 'mysql') {
        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=%s', $c['host'], (int)$c['port'], $c['name'], $c['charset']);
        $pdo = new PDO($dsn, $c['user'], $c['pass'], $opts);
        return $pdo;
    }

    // SQLite: fayl bo'lmasa — yaratamiz va demo ma'lumot bilan to'ldiramiz
    $path  = $c['sqlite_path'];
    $fresh = !file_exists($path);
    if ($fresh && !is_dir(dirname($path))) {
        mkdir(dirname($path), 0775, true);
    }
    $pdo = new PDO('sqlite:' . $path, null, null, $opts);
    $pdo->exec('PRAGMA foreign_keys = ON');
    if ($fresh) {
        require_once __DIR__ . '/../database/installer.php';
        install_database($pdo, 'sqlite');
    }
    return $pdo;
}

function is_mysql(): bool
{
    return config()['db']['driver'] === 'mysql';
}
