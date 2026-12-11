<?php
/**
 * GET  /api/auth.php                      — joriy foydalanuvchi + CSRF token
 * POST /api/auth.php {action:"login", username, password}
 * POST /api/auth.php {action:"logout"}
 */
require __DIR__ . '/_bootstrap.php';

if (method() === 'GET') {
    json_out(['ok' => true, 'user' => $_SESSION['admin'] ?? null, 'csrf' => csrf_token()]);
}
if (method() !== 'POST') {
    fail('Ruxsat etilmagan so\'rov', 405);
}

$in = body();
$action = $in['action'] ?? '';

if ($action === 'logout') {
    $_SESSION = [];
    session_destroy();
    json_out(['ok' => true]);
}

if ($action === 'login') {
    // Parolni taxmin qilishdan himoya: 5 ta xato urinishdan keyin 5 daqiqa kutish
    $lockUntil = $_SESSION['login_lock'] ?? 0;
    if ($lockUntil > time()) {
        fail('Juda ko\'p urinish. ' . ceil(($lockUntil - time()) / 60) . ' daqiqadan keyin qayta urining.', 429);
    }
    $username = str_in($in, 'username', 40);
    $password = (string)($in['password'] ?? '');

    $st = db()->prepare('SELECT id, username, password_hash, full_name FROM users WHERE username = ?');
    $st->execute([$username]);
    $u = $st->fetch();

    if (!$u || !password_verify($password, $u['password_hash'])) {
        $_SESSION['login_fails'] = ($_SESSION['login_fails'] ?? 0) + 1;
        if ($_SESSION['login_fails'] >= 5) {
            $_SESSION['login_lock'] = time() + 300;
            $_SESSION['login_fails'] = 0;
        }
        fail("Login yoki parol noto'g'ri", 401);
    }

    session_regenerate_id(true);
    unset($_SESSION['login_fails'], $_SESSION['login_lock'], $_SESSION['csrf']);
    $_SESSION['admin'] = ['id' => (int)$u['id'], 'username' => $u['username'], 'full_name' => $u['full_name']];
    json_out(['ok' => true, 'user' => $_SESSION['admin'], 'csrf' => csrf_token()]);
}

fail('Noma\'lum amal');
