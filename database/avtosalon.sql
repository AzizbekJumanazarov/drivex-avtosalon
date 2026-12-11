-- DriveX Avtosalon — MySQL ma'lumotlar bazasi (struktura + demo ma'lumotlar)
-- phpMyAdmin > Import orqali yuklang. Admin: admin / admin123 (kirgach almashtiring!)

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS requests;
DROP TABLE IF EXISTS cars;
DROP TABLE IF EXISTS brands;
DROP TABLE IF EXISTS users;

CREATE TABLE brands (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE,
  country VARCHAR(60) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE cars (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  brand_id INT UNSIGNED NOT NULL,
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
  KEY idx_cars_status (status),
  KEY idx_cars_body (body),
  KEY idx_cars_price (price),
  CONSTRAINT fk_cars_brand FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE requests (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  type VARCHAR(20) NOT NULL,
  car_id INT UNSIGNED NULL,
  name VARCHAR(80) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  message TEXT,
  preferred_date DATE NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'yangi',
  created_at DATETIME NOT NULL,
  KEY idx_req_status (status),
  CONSTRAINT fk_req_car FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(40) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(80) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO brands (id, name, country) VALUES
(1, 'Chevrolet', 'O\'zbekiston'),
(2, 'BYD', 'Xitoy'),
(3, 'Kia', 'Janubiy Koreya'),
(4, 'Hyundai', 'Janubiy Koreya'),
(5, 'Chery', 'Xitoy'),
(6, 'Haval', 'Xitoy'),
(7, 'Toyota', 'Yaponiya'),
(8, 'Li Auto', 'Xitoy');

INSERT INTO cars (id, brand_id, model, year, price, mileage, fuel, transmission, body, color, color_hex, engine, power, condition_type, status, featured, image, description, created_at) VALUES
(1, 1, 'Cobalt', 2025, 172000000, 0, 'benzin', 'avtomat', 'sedan', 'Oq', '#ECEEF1', '1.5 L', 106, 'yangi', 'sotuvda', 0, 'assets/img/cars/car-01.svg', 'Shahar va oilaviy foydalanish uchun ishonchli, tejamkor sedan. Keng yukxona, oddiy texnik xizmat va arzon ehtiyot qismlar.', '2026-11-23 02:00:00'),
(2, 1, 'Gentra', 2025, 185000000, 0, 'benzin', 'avtomat', 'sedan', 'Kumush', '#B9BEC4', '1.5 L', 107, 'yangi', 'sotuvda', 0, 'assets/img/cars/car-02.svg', 'Klassik oilaviy sedan: qulay salon, yumshoq osma va kunlik haydash uchun yetarli quvvat.', '2026-11-23 22:00:00'),
(3, 1, 'Onix', 2025, 205000000, 0, 'benzin', 'avtomat', 'sedan', 'Qizil', '#C8102E', '1.2 L Turbo', 115, 'yangi', 'sotuvda', 0, 'assets/img/cars/car-03.svg', 'Turbo dvigatelli zamonaviy sedan. Multimedia tizimi, 6 ta xavfsizlik yostiqchasi va past yoqilg\'i sarfi.', '2026-11-24 18:00:00'),
(4, 1, 'Tracker', 2025, 275000000, 0, 'benzin', 'avtomat', 'krossover', 'Ko\'k', '#1F4E9C', '1.2 L Turbo', 132, 'yangi', 'sotuvda', 1, 'assets/img/cars/car-04.svg', 'Ixcham krossover: baland klirens, panoramali tom va shahar ko\'chalari uchun chaqqon boshqaruv.', '2026-11-25 14:00:00'),
(5, 1, 'Malibu 2', 2024, 365000000, 0, 'benzin', 'avtomat', 'sedan', 'Qora', '#1D1F22', '2.0 L Turbo', 237, 'yangi', 'sotuvda', 0, 'assets/img/cars/car-05.svg', 'Biznes-klass sedan: kuchli turbo dvigatel, charm salon va keng orqa o\'rindiqlar.', '2026-11-26 10:00:00'),
(6, 1, 'Captiva', 2024, 330000000, 0, 'benzin', 'avtomat', 'krossover', 'Oq', '#ECEEF1', '1.5 L Turbo', 147, 'yangi', 'bron', 0, 'assets/img/cars/car-06.svg', '7 o\'rinli oilaviy krossover. Uzoq safarlar va katta oila uchun qulay tanlov.', '2026-11-27 06:00:00'),
(7, 1, 'Tahoe', 2023, 1050000000, 42000, 'benzin', 'avtomat', 'krossover', 'Qora', '#1D1F22', '5.3 L V8', 355, 'ishlatilgan', 'sotuvda', 1, 'assets/img/cars/car-07.svg', 'To\'liq o\'lchamli premium SUV. Bitta egasi, rasmiy servis tarixi, ideal holatda.', '2026-11-28 02:00:00'),
(8, 2, 'Song Plus Champion', 2025, 390000000, 0, 'gibrid', 'avtomat', 'krossover', 'Kulrang', '#6B7078', '1.5 L DM-i', 197, 'yangi', 'sotuvda', 1, 'assets/img/cars/car-08.svg', 'Plug-in gibrid krossover: shaharda elektr rejimda, trassada gibrid rejimda. 100 km ga 1-4 litr atrofida sarf.', '2026-11-28 22:00:00'),
(9, 2, 'Chazor', 2025, 330000000, 0, 'gibrid', 'avtomat', 'sedan', 'Oq', '#ECEEF1', '1.5 L DM-i', 179, 'yangi', 'sotuvda', 0, 'assets/img/cars/car-09.svg', 'Gibrid sedan: zamonaviy dizayn, katta sensorli ekran va juda past yoqilg\'i sarfi.', '2026-11-29 18:00:00'),
(10, 2, 'Han EV', 2024, 520000000, 0, 'elektr', 'avtomat', 'sedan', 'Qora', '#1D1F22', 'Elektr', 517, 'yangi', 'sotuvda', 0, 'assets/img/cars/car-10.svg', 'To\'liq elektr flagman sedan. Bir quvvatlashda 600 km gacha yurish, 0-100 km/soat 3.9 soniyada.', '2026-11-30 14:00:00'),
(11, 3, 'K5', 2024, 390000000, 0, 'benzin', 'avtomat', 'sedan', 'Qizil', '#C8102E', '2.5 L', 194, 'yangi', 'sotuvda', 1, 'assets/img/cars/car-11.svg', 'Sport ruhidagi sedan: past va keng silueti, raqamli panel va boy jihozlar.', '2026-12-01 10:00:00'),
(12, 3, 'Sportage', 2024, 420000000, 0, 'benzin', 'avtomat', 'krossover', 'Kumush', '#B9BEC4', '2.0 L', 150, 'yangi', 'sotuvda', 0, 'assets/img/cars/car-12.svg', 'Mashhur o\'rta o\'lchamli krossover. Ikki ekranli panel, to\'liq yuritma va keng yukxona.', '2026-12-02 06:00:00'),
(13, 4, 'Tucson', 2024, 430000000, 0, 'benzin', 'avtomat', 'krossover', 'Ko\'k', '#1F4E9C', '2.0 L', 156, 'yangi', 'sotuvda', 0, 'assets/img/cars/car-13.svg', 'Parametrik dizaynli krossover. Yuqori xavfsizlik reytingi va boy standart komplektatsiya.', '2026-12-03 02:00:00'),
(14, 4, 'Elantra', 2023, 255000000, 28000, 'benzin', 'avtomat', 'sedan', 'Oq', '#ECEEF1', '1.6 L', 128, 'ishlatilgan', 'sotilgan', 0, 'assets/img/cars/car-14.svg', 'Yaxshi holatdagi sedan, kam yurgan. Barcha texnik xizmatlar o\'z vaqtida bajarilgan.', '2026-12-03 22:00:00'),
(15, 5, 'Tiggo 7 Pro Max', 2025, 310000000, 0, 'benzin', 'avtomat', 'krossover', 'Kulrang', '#6B7078', '1.5 L Turbo', 147, 'yangi', 'sotuvda', 0, 'assets/img/cars/car-15.svg', 'Narx va jihozlar nisbati bo\'yicha kuchli krossover: 360° kamera, panorama va issiq o\'rindiqlar.', '2026-12-04 18:00:00'),
(16, 6, 'Jolion', 2025, 285000000, 0, 'benzin', 'avtomat', 'krossover', 'Yashil', '#3E6B48', '1.5 L Turbo', 150, 'yangi', 'sotuvda', 0, 'assets/img/cars/car-16.svg', 'Yosh va faol haydovchilar uchun ixcham krossover. Zamonaviy salon va qulay narx.', '2026-12-05 14:00:00'),
(17, 7, 'Camry', 2024, 560000000, 0, 'benzin', 'avtomat', 'sedan', 'Qora', '#1D1F22', '2.5 L', 200, 'yangi', 'sotuvda', 1, 'assets/img/cars/car-17.svg', 'Ishonchliligi bilan tanilgan biznes-sedan. Qimmatini yo\'qotmaydi, sokin va qulay yurish.', '2026-12-06 10:00:00'),
(18, 7, 'Hilux', 2024, 520000000, 0, 'dizel', 'avtomat', 'pikap', 'Oq', '#ECEEF1', '2.8 L Dizel', 204, 'yangi', 'sotuvda', 0, 'assets/img/cars/car-18.svg', 'Mustahkam ramali pikap. To\'liq yuritma, yuk va yo\'lsizlik uchun yaratilgan.', '2026-12-07 06:00:00'),
(19, 8, 'L7', 2024, 640000000, 0, 'gibrid', 'avtomat', 'krossover', 'Kumush', '#B9BEC4', '1.5 L EREV', 449, 'yangi', 'sotuvda', 1, 'assets/img/cars/car-19.svg', 'Premium gibrid krossover: 1000 km dan ortiq umumiy yurish masofasi, aqlli salon va massajli o\'rindiqlar.', '2026-12-08 02:00:00'),
(20, 1, 'Damas', 2025, 98000000, 0, 'benzin', 'mexanika', 'miniven', 'Oq', '#ECEEF1', '0.8 L', 38, 'yangi', 'sotuvda', 0, 'assets/img/cars/car-20.svg', 'Kichik biznes va yuk tashish uchun eng arzon va amaliy miniven.', '2026-12-08 22:00:00'),
(21, 3, 'Carnival', 2024, 620000000, 0, 'dizel', 'avtomat', 'miniven', 'Qora', '#1D1F22', '2.2 L Dizel', 199, 'yangi', 'sotuvda', 0, 'assets/img/cars/car-21.svg', '8 o\'rinli premium miniven. Elektr surilma eshiklar va biznes-klass ikkinchi qator.', '2026-12-09 18:00:00'),
(22, 1, 'Spark', 2022, 105000000, 35000, 'benzin', 'mexanika', 'hetchbek', 'Sariq', '#E8B321', '1.25 L', 85, 'ishlatilgan', 'sotuvda', 0, 'assets/img/cars/car-22.svg', 'Shahar uchun ixcham hetchbek. Kam sarf, oson parkovka. Bitta egasi.', '2026-12-10 14:00:00');

INSERT INTO requests (type, car_id, name, phone, message, preferred_date, status, created_at) VALUES
('test_drive', 4, 'Sardor Rahimov', '+998901234567', 'Shanba kuni ertalab kelsam bo\'ladimi?', '2026-12-14', 'yangi', '2026-12-11 10:00:00'),
('credit', 8, 'Dilnoza Karimova', '+998935551122', '30% boshlang\'ich to\'lov, 36 oy', NULL, 'jarayonda', '2026-12-11 10:00:00'),
('contact', NULL, 'Javlonbek Otajonov', '+998977001010', 'Trade-in qabul qilasizmi?', NULL, 'yakunlandi', '2026-12-11 10:00:00');

INSERT INTO users (username, password_hash, full_name, created_at) VALUES ('admin', '$2y$10$oMkBNnROpK8EJ6HxVtL2GecEPAcSEDBKAEKN4riincketvVcz6CZe', 'Administrator', '2026-12-11 10:00:00');

SET FOREIGN_KEY_CHECKS = 1;
