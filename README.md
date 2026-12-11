# DriveX — Avtosalon uchun veb-sayt

O'quv loyihasi: avtosalon sayti (frontend + PHP backend + admin panel).

- **Frontend:** HTML5, CSS3 (o'zgaruvchilar, Grid/Flexbox, moslashuvchan dizayn), JavaScript (ES2017+, kutubxonasiz)
- **Backend:** PHP 7.4+ / 8.x, REST API (JSON), PDO
- **Ma'lumotlar bazasi:** SQLite (sozlashsiz) yoki MySQL / MariaDB
- **Dizayn:** Figma — https://www.figma.com/design/GpvwPKGu3RiX4gizCN0pIA (batafsil: `design/FIGMA.md`), `design/screens/` da sahifa rasmlari
- **Hujjat:** `docs/Avtosalon loyiha hujjati.docx`

---

## 1. Tez ishga tushirish (kompyuterda)

### A) PHP bilan — to'liq ishlaydi (tavsiya)
```bash
cd avtosalon
php -S localhost:8000
```
Brauzerda: `http://localhost:8000` — sayt, `http://localhost:8000/admin/` — admin panel.
Baza (SQLite) birinchi ochilganda o'zi yaratiladi: `database/data/avtosalon.sqlite`.

> XAMPP / OpenServer ishlatsangiz: papkani `htdocs/` (yoki `domains/`) ichiga tashlang va `http://localhost/avtosalon/` ni oching.

### B) VS Code "Live Server" bilan — faqat ko'rish uchun
Live Server PHP ni ishga tushirmaydi. Shuning uchun sayt **demo rejimda** ochiladi:
mashinalar `assets/js/demo-data.js` dan olinadi, arizalar brauzerning o'zida saqlanadi,
pastki chap burchakda "Demo rejim" yozuvi chiqadi. Admin panel bu rejimda ishlamaydi.

---

## 2. Hostingga (live serverga) yuklash

1. Hosting panelida (cPanel, ISPmanager va h.k.) **File Manager** ni oching.
2. `public_html/` papkasiga loyiha ichidagi **barcha fayllarni** yuklang
   (zip ni yuklab, panelda "Extract" qilish eng oson).
3. `database/` va `uploads/` papkalariga yozish huquqini bering (odatda 755 yoki 775).
4. Saytni oching: `https://sizning-domen.uz` — hammasi ishlashi kerak (SQLite rejimi).
5. Admin panel: `https://sizning-domen.uz/admin/` → login **admin**, parol **admin123**.
   **Kirgach darhol "Sozlamalar" bo'limida parolni almashtiring.**

### MySQL ishlatmoqchi bo'lsangiz
1. Hosting panelida baza va foydalanuvchi yarating.
2. phpMyAdmin → bazani tanlang → **Import** → `database/avtosalon.sql`.
3. `api/config.php` da:
   ```php
   'driver' => 'mysql',
   'host'   => 'localhost',
   'name'   => 'baza_nomi',
   'user'   => 'foydalanuvchi',
   'pass'   => 'parol',
   ```
4. (Muqobil yo'l: 2-qadam o'rniga brauzerda `/install.php?key=drivex-2026` ni oching.)
5. Ishlagach `install.php` faylini serverdan o'chiring.

### Xavfsizlik bo'yicha eslatmalar
- `database/.htaccess` baza faylini yuklab olishni taqiqlaydi (Apache). Nginx hostingda
  `database/` papkasiga kirishni server sozlamasida yoping yoki MySQL dan foydalaning.
- `uploads/.htaccess` yuklangan fayllar ichida PHP ishga tushishini taqiqlaydi.
- `api/config.php` dagi `install_key` ni o'zgartiring.

---

## 3. Papkalar tuzilmasi

```
avtosalon/
├── index.html            Bosh sahifa
├── catalog.html          Katalog (filtr, saralash, sevimlilar)
├── car.html              Mashina sahifasi (?id=...)
├── credit.html           Kredit kalkulyatori va to'lov jadvali
├── contact.html          Aloqa
├── admin/                Admin panel (index.html + admin.js)
├── api/                  PHP backend (REST API)
│   ├── config.php        Sozlamalar (baza, yuklash, kalit)
│   ├── db.php            PDO ulanish
│   ├── _bootstrap.php    Umumiy funksiyalar, sessiya, CSRF
│   ├── cars.php          GET  mashinalar ro'yxati / bitta mashina
│   ├── brands.php        GET  brendlar
│   ├── requests.php      POST mijoz arizasi
│   ├── auth.php          Login / logout
│   └── admin/            Admin API: cars, requests, brands, stats, upload, account
├── assets/
│   ├── css/              style.css, admin.css, fonts.css
│   ├── js/               core.js, calc.js, demo-data.js, pages/*.js
│   ├── img/cars/         Mashina rasmlari (SVG)
│   └── fonts/            Manrope, Unbounded (OFL litsenziya)
├── database/
│   ├── avtosalon.sql     MySQL dump (struktura + demo ma'lumot)
│   ├── installer.php     Jadvallarni yaratish
│   └── seed.json         Demo ma'lumotlar
├── uploads/cars/         Admin yuklagan rasmlar
├── design/               Dizayn (Figma havola + sahifa rasmlari)
└── install.php           MySQL o'rnatuvchi (ishlatib bo'lgach o'chiring)
```

## 4. API qisqacha

| Metod | Manzil | Vazifasi |
|---|---|---|
| GET | `api/cars.php?body=sedan&max_price=300000000&sort=price_asc` | Filtrlangan ro'yxat |
| GET | `api/cars.php?id=4` | Bitta mashina + o'xshashlari |
| GET | `api/brands.php` | Brendlar va mashinalar soni |
| POST | `api/requests.php` | Ariza: `{type, name, phone, car_id?, message?, preferred_date?}` |
| POST | `api/auth.php` | `{action:"login", username, password}` |
| GET/POST | `api/admin/cars.php` | Ro'yxat / `{action:"save"\|"delete"}` |
| GET/POST | `api/admin/requests.php` | Ro'yxat / status o'zgartirish |
| GET | `api/admin/stats.php` | Boshqaruv paneli statistikasi |
| POST | `api/admin/upload.php` | Rasm yuklash (multipart, `image`) |

Admin so'rovlari sessiya va `X-CSRF-Token` sarlavhasi bilan himoyalangan.

## 5. Eslatma

Narxlar, manzil va telefon raqami — o'quv loyihasi uchun shartli (demo) ma'lumotlar.
