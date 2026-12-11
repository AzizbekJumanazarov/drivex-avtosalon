<?php
/**
 * Jadvallarni yaratadi va seed.json dagi demo ma'lumotlarni yozadi.
 * SQLite rejimida avtomatik, MySQL rejimida /install.php orqali chaqiriladi.
 */

function install_schema_sql(string $driver): array
{
    if ($driver === 'mysql') {
        $pk = 'INT UNSIGNED AUTO_INCREMENT PRIMARY KEY';
        $fk = 'INT UNSIGNED';
        $tail = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    } else {
        $pk = 'INTEGER PRIMARY KEY AUTOINCREMENT';
        $fk = 'INTEGER';
        $tail = '';
    }
    return [
        "CREATE TABLE IF NOT EXISTS brands (
            id $pk,
            name VARCHAR(60) NOT NULL UNIQUE,
            country VARCHAR(60) NOT NULL DEFAULT ''
        )$tail",
        "CREATE TABLE IF NOT EXISTS cars (
            id $pk,
            brand_id $fk NOT NULL,
            model VARCHAR(80) NOT NULL,
            year SMALLINT NOT NULL,
            price BIGINT NOT NULL,
            mileage INT NOT NULL DEFAULT 0,
            fuel VARCHAR(20) NOT NULL,
            transmission VARCHAR(20) NOT NULL,
            body VARCHAR(20) NOT NULL,
            color VARCHAR(40) NOT NULL DEFAULT '',
            color_hex VARCHAR(9) NOT NULL DEFAULT '#cccccc',
            engine VARCHAR(40) NOT NULL DEFAULT '',
            power SMALLINT NOT NULL DEFAULT 0,
            condition_type VARCHAR(20) NOT NULL DEFAULT 'yangi',
            status VARCHAR(20) NOT NULL DEFAULT 'sotuvda',
            featured TINYINT NOT NULL DEFAULT 0,
            image VARCHAR(255) NOT NULL DEFAULT '',
            description TEXT,
            created_at DATETIME NOT NULL,
            FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE RESTRICT
        )$tail",
        "CREATE TABLE IF NOT EXISTS requests (
            id $pk,
            type VARCHAR(20) NOT NULL,
            car_id $fk NULL,
            name VARCHAR(80) NOT NULL,
            phone VARCHAR(20) NOT NULL,
            message TEXT,
            preferred_date DATE NULL,
            status VARCHAR(20) NOT NULL DEFAULT 'yangi',
            created_at DATETIME NOT NULL,
            FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE SET NULL
        )$tail",
        "CREATE TABLE IF NOT EXISTS users (
            id $pk,
            username VARCHAR(40) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            full_name VARCHAR(80) NOT NULL DEFAULT '',
            created_at DATETIME NOT NULL
        )$tail",
    ];
}

function install_database(PDO $pdo, string $driver): void
{
    foreach (install_schema_sql($driver) as $sql) {
        $pdo->exec($sql);
    }
    if ((int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn() > 0) {
        return; // allaqachon o'rnatilgan
    }

    $seed = json_decode(file_get_contents(__DIR__ . '/seed.json'), true);
    $now = date('Y-m-d H:i:s');

    $pdo->beginTransaction();
    $st = $pdo->prepare('INSERT INTO brands (id, name, country) VALUES (?, ?, ?)');
    foreach ($seed['brands'] as $b) {
        $st->execute([$b['id'], $b['name'], $b['country']]);
    }

    $st = $pdo->prepare('INSERT INTO cars (id, brand_id, model, year, price, mileage, fuel, transmission, body, color, color_hex,
        engine, power, condition_type, status, featured, image, description, created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
    foreach ($seed['cars'] as $i => $c) {
        $created = date('Y-m-d H:i:s', time() - (count($seed['cars']) - $i) * 3600 * 20);
        $st->execute([
            $c['id'], $c['brand_id'], $c['model'], $c['year'], $c['price'], $c['mileage'], $c['fuel'],
            $c['transmission'], $c['body'], $c['color'], $c['color_hex'], $c['engine'], $c['power'],
            $c['condition_type'], $c['status'], $c['featured'], sprintf('assets/img/cars/car-%02d.svg', $c['id']),
            $c['description'], $created,
        ]);
    }

    $st = $pdo->prepare('INSERT INTO requests (type, car_id, name, phone, message, preferred_date, status, created_at) VALUES (?,?,?,?,?,?,?,?)');
    foreach ($seed['requests'] as $r) {
        $st->execute([$r['type'], $r['car_id'], $r['name'], $r['phone'], $r['message'], $r['preferred_date'], $r['status'], $now]);
    }

    // Standart admin: admin / admin123 — saytni ishga tushirgach albatta o'zgartiring!
    // Serverda ADMIN_PASSWORD muhit o'zgaruvchisi berilsa, o'sha parol ishlatiladi.
    $adminPass = getenv('ADMIN_PASSWORD') ?: 'admin123';
    $st = $pdo->prepare('INSERT INTO users (username, password_hash, full_name, created_at) VALUES (?, ?, ?, ?)');
    $st->execute(['admin', password_hash($adminPass, PASSWORD_DEFAULT), 'Administrator', $now]);
    $pdo->commit();

    // SQLite da AUTOINCREMENT hisoblagichi id lar bilan mos bo'lishi uchun
    if ($driver === 'mysql') {
        $pdo->exec('ALTER TABLE brands AUTO_INCREMENT = ' . (count($seed['brands']) + 1));
        $pdo->exec('ALTER TABLE cars AUTO_INCREMENT = ' . (count($seed['cars']) + 1));
    }
}
