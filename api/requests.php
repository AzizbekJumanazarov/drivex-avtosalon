<?php
/**
 * POST /api/requests.php — mijoz arizasi (test-drayv, kredit yoki aloqa).
 * Tana: { type, name, phone, car_id?, message?, preferred_date?, website (honeypot) }
 */
require __DIR__ . '/_bootstrap.php';

if (method() !== 'POST') {
    fail('Faqat POST so\'rov', 405);
}
$in = body();

// Bot himoyasi: yashirin "website" maydoni to'ldirilgan bo'lsa — jim qabul qilamiz
if (!empty($in['website'])) {
    json_out(['ok' => true, 'id' => 0]);
}

// Oddiy cheklov: bitta sessiyadan 10 daqiqada 5 tadan ko'p ariza yo'q
$now = time();
$_SESSION['req_times'] = array_values(array_filter($_SESSION['req_times'] ?? [], function ($t) use ($now) {
    return $t > $now - 600;
}));
if (count($_SESSION['req_times']) >= 5) {
    fail("Juda ko'p ariza yuborildi. Birozdan keyin urinib ko'ring.", 429);
}

$type = str_in($in, 'type', 20);
$name = str_in($in, 'name', 80);
$phoneRaw = str_in($in, 'phone', 30);
$message = str_in($in, 'message', 1000);
$date = str_in($in, 'preferred_date', 10);
$carId = int_in($in, 'car_id');

$errors = [];
if (!in_array($type, REQ_TYPES, true)) {
    $errors['type'] = "Ariza turi noto'g'ri";
}
if (mb_strlen($name) < 2) {
    $errors['name'] = 'Ismingizni kiriting';
}
$digits = preg_replace('/\D+/', '', $phoneRaw);
if (strlen($digits) === 9) {
    $digits = '998' . $digits; // 90 123 45 67 -> 998901234567
}
if (strlen($digits) < 9 || strlen($digits) > 15) {
    $errors['phone'] = "Telefon raqam noto'g'ri";
}
if ($date !== '') {
    $d = DateTime::createFromFormat('Y-m-d', $date);
    if (!$d || $d->format('Y-m-d') !== $date) {
        $errors['preferred_date'] = "Sana noto'g'ri";
    } elseif ($date < date('Y-m-d')) {
        $errors['preferred_date'] = "O'tgan sanani tanlab bo'lmaydi";
    }
}
if ($type === 'test_drive' && !$carId) {
    $errors['car_id'] = 'Test-drayv uchun mashinani tanlang';
}
if ($carId) {
    $st = db()->prepare('SELECT id FROM cars WHERE id = ?');
    $st->execute([$carId]);
    if (!$st->fetch()) {
        $errors['car_id'] = 'Mashina topilmadi';
    }
}
if ($errors) {
    fail("Ma'lumotlarni tekshiring", 422, ['fields' => $errors]);
}

$st = db()->prepare('INSERT INTO requests (type, car_id, name, phone, message, preferred_date, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
$st->execute([$type, $carId ?: null, $name, '+' . $digits, $message, $date ?: null, 'yangi', now()]);
$_SESSION['req_times'][] = $now;

json_out(['ok' => true, 'id' => (int)db()->lastInsertId()], 201);
