-- Database Schema for PT. DMS Tour & Travel (Daanish Mika Salsa)
CREATE DATABASE IF NOT EXISTS dmstourtravel_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE dmstourtravel_db;

-- 1. Users Table (Admin & Staff)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'staff') DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Packages Table (Umroh & Haji Khusus)
CREATE TABLE IF NOT EXISTS packages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  category ENUM('umroh', 'haji_khusus') NOT NULL DEFAULT 'umroh',
  subcategory ENUM('reguler', 'plus_wisata', 'vip', 'haji_khusus', 'furoda') NOT NULL DEFAULT 'reguler',
  price_quad DECIMAL(15, 2) NOT NULL DEFAULT 0,
  price_triple DECIMAL(15, 2) NOT NULL DEFAULT 0,
  price_double DECIMAL(15, 2) NOT NULL DEFAULT 0,
  currency ENUM('IDR', 'USD') NOT NULL DEFAULT 'IDR',
  duration_days INT NOT NULL DEFAULT 9,
  departure_date DATE NOT NULL,
  airline VARCHAR(120) NOT NULL,
  departure_city VARCHAR(120) NOT NULL DEFAULT 'Jakarta (CGK) / Bandar Lampung (TKG)',
  hotel_makkah VARCHAR(160) NOT NULL,
  hotel_makkah_star TINYINT NOT NULL DEFAULT 5,
  hotel_madinah VARCHAR(160) NOT NULL,
  hotel_madinah_star TINYINT NOT NULL DEFAULT 5,
  total_seats INT NOT NULL DEFAULT 45,
  available_seats INT NOT NULL DEFAULT 20,
  image_url VARCHAR(255) DEFAULT '/images/hero-kaaba.jpg',
  badge VARCHAR(80) DEFAULT NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('active', 'full', 'draft') NOT NULL DEFAULT 'active',
  description TEXT,
  facilities TEXT,
  itinerary TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. Testimonials Table
CREATE TABLE IF NOT EXISTS testimonials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  jamaah_name VARCHAR(120) NOT NULL,
  package_name VARCHAR(160) NOT NULL,
  city VARCHAR(100) NOT NULL DEFAULT 'Bandar Lampung',
  rating TINYINT NOT NULL DEFAULT 5,
  quote TEXT NOT NULL,
  departure_year VARCHAR(20) NOT NULL DEFAULT '2026',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Inquiries / Konsultasi Table
CREATE TABLE IF NOT EXISTS inquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(150) DEFAULT NULL,
  package_id INT DEFAULT NULL,
  package_title VARCHAR(200) DEFAULT NULL,
  inquiry_type ENUM('konsultasi', 'pendaftaran', 'haji_khusus', 'kerjasama') NOT NULL DEFAULT 'konsultasi',
  pax_count INT NOT NULL DEFAULT 1,
  message TEXT NOT NULL,
  status ENUM('new', 'contacted', 'closed') NOT NULL DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_inquiry_package FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE SET NULL
);

-- Sample Packages Data (Umroh & Haji Khusus)
INSERT INTO packages (
  title, slug, category, subcategory, price_quad, price_triple, price_double,
  currency, duration_days, departure_date, airline, departure_city,
  hotel_makkah, hotel_makkah_star, hotel_madinah, hotel_madinah_star,
  total_seats, available_seats, image_url, badge, is_featured, status,
  description, facilities, itinerary
) VALUES
(
  'Umroh Reguler Berkah Awal Musim',
  'umroh-reguler-berkah-awal-musim',
  'umroh',
  'reguler',
  28900000, 30900000, 32900000,
  'IDR', 9, '2027-02-15', 'Saudia Airlines (Direct)', 'Jakarta (CGK) - Bandar Lampung',
  'Makkah Towers / Setaraf', 5, 'Frontel Al Harithia / Setaraf', 5,
  45, 18, '/images/hero-kaaba.jpg', 'Best Seller', 1, 'active',
  'Program Umroh Reguler 9 Hari dengan penerbangan langsung tanpa transit bersama Saudia Airlines. Fokus ibadah khusyuk dengan hotel strategis di pelataran Masjidil Haram dan Masjid Nabawi.',
  'Tiket Pesawat PP Saudia Airlines|Visa Umroh Resmi Siskopatuh|Hotel Bintang 5 Makkah & Madinah|Makan Fullboard 3x Sehari Menu Nusantara|Manasik Umroh 2x|Muthawif & Tour Leader Berpengalaman|Perlengkapan Umroh Eksklusif|Air Zamzam 5 Liter',
  'Hari 1: Keberangkatan Jakarta - Madinah|Hari 2-4: Ibadah & Ziarah Raudhah di Madinah|Hari 5: Miqat Bir Ali menuju Makkah & Umroh Pertama|Hari 6-7: Ibadah & City Tour Makkah|Hari 8: Tawaf Wada & Menuju Jeddah|Hari 9: Tiba di Tanah Air'
),
(
  'Umroh Plus Turki Istanbul & Cappadocia',
  'umroh-plus-turki-istanbul-cappadocia',
  'umroh',
  'plus_wisata',
  38500000, 41000000, 43500000,
  'IDR', 12, '2027-03-10', 'Turkish Airlines', 'Jakarta (CGK)',
  'Pullman Zamzam Makkah', 5, 'Anwar Al Madinah Movenpick', 5,
  40, 12, '/images/umroh-turki.jpg', 'Favorit Keluarga', 1, 'active',
  'Perjalanan spiritual Umroh yang dipadukan dengan napak tilas kejayaan Islam di Turki. Mengunjungi Hagia Sophia, Blue Mosque, Topkapi Palace, dan keindahan alam Cappadocia.',
  'Tiket Pesawat PP Turkish Airlines|Hotel Bintang 5 Makkah, Madinah & Istanbul|Visa Umroh & Tour Turki|Bosphorus Cruise Private|Makan Halal Fullboard|Muthawif & Guide Profesional|Asuransi Perjalanan',
  'Hari 1-2: Jakarta - Istanbul City Tour|Hari 3-4: Cappadocia Tour & Balon Udara|Hari 5-7: Madinah & Ziarah Nabawi|Hari 8-10: Makkah & Ibadah Umroh|Hari 11-12: Kepulangan ke Indonesia'
),
(
  'Umroh VIP Pelataran Haram & Kereta Cepat',
  'umroh-vip-pelataran-haram-kereta-cepat',
  'umroh',
  'vip',
  42900000, 46500000, 49900000,
  'IDR', 9, '2027-02-28', 'Garuda Indonesia (Direct)', 'Jakarta (CGK)',
  'Swissotel Al Maqam Makkah', 5, 'The Oberoi Madinah / Setaraf', 5,
  30, 8, '/images/madinah-nabawi.jpg', 'VIP Eksklusif', 1, 'active',
  'Kenyamanan maksimal bagi jamaah yang mengutamakan jarak hotel 0 meter dari pelataran masjid serta perjalanan antar kota suci menggunakan Kereta Cepat Haramain.',
  'Tiket Garuda Indonesia Direct|Kereta Cepat Haramain Madinah-Makkah|Hotel Pelataran 0 Meter|Lounge Bandara Eksklusif|Muthawif Khusus & Pendamping Lansia|City Tour Thaif Gratis|Perlengkapan Koper Premium',
  'Hari 1: Jakarta - Madinah via Garuda|Hari 2-4: Ibadah di Masjid Nabawi|Hari 5: Kereta Cepat Haramain ke Makkah|Hari 6-7: Ibadah & City Tour Thaif|Hari 8-9: Tawaf Wada & Kepulangan'
),
(
  'Umroh Plus Thaif & Ziarah Sejarah',
  'umroh-plus-thaif-ziarah-sejarah',
  'umroh',
  'plus_wisata',
  31500000, 33500000, 35500000,
  'IDR', 10, '2027-04-05', 'Saudia Airlines', 'Jakarta (CGK) - Bandar Lampung',
  'Grand Makkah Hotel', 4, 'Dallah Taibah Madinah', 4,
  45, 24, '/images/jamaah-bimbingan.jpg', 'Promo Lampung', 0, 'active',
  'Paket Umroh 10 hari lengkap dengan wisata religi ke kota sejuk Thaif, mencicipi kuliner khas Arab serta ziarah masjid bersejarah.',
  'Tiket PP Saudia Airlines|Free City Tour Thaif & Kereta Gantung|Hotel Bintang 4 Dekat Masjid|Makan 3x Sehari|Manasik & Perlengkapan Lengkap|Handling Bandara',
  'Hari 1: Keberangkatan menuju Jeddah - Madinah|Hari 2-4: Ibadah & Ziarah Madinah|Hari 5-8: Ibadah Umroh & Wisata Thaif|Hari 9-10: Kepulangan ke Tanah Air'
),
(
  'Umroh Syawal Penuh Keberkahan',
  'umroh-syawal-penuh-keberkahan',
  'umroh',
  'reguler',
  29500000, 31500000, 33500000,
  'IDR', 9, '2027-04-20', 'Lion Air / Saudia', 'Jakarta (CGK)',
  'Olayan Ajyad Makkah', 4, 'concorde Dar Al Khair', 4,
  45, 31, '/images/hero-kaaba.jpg', 'Seat Tersedia', 0, 'active',
  'Meraih keutamaan ibadah di bulan Syawal dengan suasana Masjidil Haram yang lebih tenang dan nyaman untuk seluruh keluarga.',
  'Tiket Pesawat PP|Visa Umroh Resmi|Hotel Bintang 4|Makan 3x Sehari|Pembimbing Ibadah Bersertifikat|Air Zamzam 5L',
  'Hari 1: Jakarta - Madinah|Hari 2-4: Ibadah di Madinah|Hari 5-8: Ibadah Umroh di Makkah|Hari 9: Kembali ke Indonesia'
),
(
  'Haji Khusus VIP Grade A (PIHK Resmi)',
  'haji-khusus-vip-grade-a-pihk',
  'haji_khusus',
  'haji_khusus',
  215000000, 248000000, 280000000,
  'IDR', 26, '2027-05-20', 'Saudia Airlines (Direct)', 'Jakarta (CGK)',
  'Fairmont Clock Tower / Al Marwa Rotana', 5, 'Anwar Al Madinah Movenpick', 5,
  45, 10, '/images/haji-vip.jpg', 'Maktab VIP Grade A', 1, 'active',
  'Program Haji Khusus resmi terdaftar PIHK Kemenag RI dengan masa tunggu jauh lebih singkat (5-7 tahun). Fasilitas Maktab VIP dekat Jamarat, hotel bintang 5 pelataran, dan bimbingan intensif.',
  'Kuota Resmi Porsi Haji Khusus Kemenag|Maktab Armina VIP Grade A (AC & Katering)|Hotel Bintang 5 Pelataran Haram|Apartemen Transit Aziziyah Nyaman|Kereta Cepat Haramain|Dokter & Pembimbing Ibadah 24 Jam|Free City Tour Thaif',
  'Hari 1-5: Madinah & Arbain|Hari 6-10: Makkah & Umroh Qudum|Hari 11-15: Puncak Haji Arafah, Muzdalifah, Mina|Hari 16-24: Pemantapan Ibadah & Ziarah|Hari 25-26: Kepulangan ke Tanah Air'
),
(
  'Haji Khusus Reguler Resmi Kemenag',
  'haji-khusus-reguler-resmi-kemenag',
  'haji_khusus',
  'haji_khusus',
  185000000, 208000000, 232000000,
  'IDR', 25, '2027-05-22', 'Garuda Indonesia', 'Jakarta (CGK)',
  'Swissotel Makkah / Setaraf', 5, 'Pullman Zamzam Madinah', 5,
  45, 16, '/images/madinah-nabawi.jpg', 'Resmi Siskopatuh', 1, 'active',
  'Solusi Haji Khusus dengan biaya terjangkau, legalitas terjamin, dan pendampingan penuh sejak pendaftaran porsi hingga kembali menjadi Haji Mabrur.',
  'Porsi Resmi Siskopatuh Kemenag|Hotel Bintang 5 Makkah & Madinah|Tenda Mina Ber-AC|Makan 3x Sehari|Bimbingan Manasik Intensif|Tim Medis & Muthawif',
  'Hari 1-5: Madinah|Hari 6-12: Makkah|Hari 13-17: Armuzna|Hari 18-25: Penyempurnaan Ibadah & Kepulangan'
),
(
  'Haji Furoda / Mujamalah Langsung Berangkat',
  'haji-furoda-mujamalah-langsung-berangkat',
  'haji_khusus',
  'furoda',
  345000000, 375000000, 415000000,
  'IDR', 24, '2027-05-25', 'Saudia Airlines Business/Economy', 'Jakarta (CGK)',
  'Raffles / Fairmont Makkah', 5, 'Oberoi / Hilton Madinah', 5,
  25, 6, '/images/haji-vip.jpg', 'Tanpa Antri', 1, 'active',
  'Program Haji Mujamalah menggunakan Visa Furoda resmi Kerajaan Arab Saudi — langsung berangkat di tahun yang sama tanpa antri masa tunggu.',
  'Visa Haji Furoda Resmi Kerajaan Saudi|Langsung Berangkat Tanpa Masa Tunggu|Maktab VIP Khusus Furoda|Hotel Bintang 5 Terbaik|Kereta Cepat Haramain|Layanan Concierge 24 Jam',
  'Hari 1-4: Madinah VIP|Hari 5-10: Makkah & Persiapan Haji|Hari 11-15: Armuzna VIP|Hari 16-24: Ibadah Penutup & Kepulangan'
);

-- Sample Testimonials
INSERT INTO testimonials (jamaah_name, package_name, city, rating, quote, departure_year, is_active) VALUES
('H. Ahmad Fauzi & Keluarga', 'Umroh Reguler Berkah Awal Musim', 'Bandar Lampung', 5, 'Alhamdulillah pelayanan PT. DMS Tour & Travel sangat amanah. Mulai dari manasik di Lampung sampai di Tanah Suci semua dibimbing dengan sabar dan hotelnya benar-benar dekat Masjidil Haram.', '2026', 1),
('Hj. Siti Aminah', 'Umroh VIP Pelataran Haram', 'Metro, Lampung', 5, 'MasyaAllah sangat nyaman untuk orang tua. Kursi roda dibantu tim muthawif, makanannya cocok di lidah Indonesia, dan tidak ada biaya tersembunyi.', '2026', 1),
('dr. Hendra Wijaya', 'Umroh Plus Turki Istanbul', 'Bandar Lampung', 5, 'Perjalanan ibadah sekaligus wisata sejarah Islam di Turki yang sangat berkesan. Tour leader DMS sangat profesional dan jadwal tepat waktu.', '2026', 1),
('H. Ridwan Kamiluddin', 'Haji Khusus VIP Grade A', 'Pringsewu, Lampung', 5, 'Terima kasih Pak Agustam dan seluruh tim DMS Tours & Travel yang telah mendampingi kami selama 26 hari ibadah Haji Khusus dengan fasilitas terbaik.', '2025', 1),
('Ibu Nurhayati', 'Umroh Plus Thaif', 'Kalianda, Lampung Selatan', 5, 'Dari awal konsultasi via WhatsApp sampai pulang ke tanah air selalu responsif. InsyaAllah tahun depan berangkat lagi bersama keluarga besar.', '2026', 1);

-- 5. Site Settings Table (Sosial Media & Konfigurasi)
CREATE TABLE IF NOT EXISTS site_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(80) NOT NULL UNIQUE,
  setting_value TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO site_settings (setting_key, setting_value) VALUES
('instagram_url', 'https://instagram.com/dmstourtravel'),
('tiktok_url', 'https://tiktok.com/@dmstourtravel'),
('facebook_url', 'https://facebook.com/dmstourtravel'),
('whatsapp_number', '6282185151511'),
('phone_display', '0821-8515-1511'),
('office_address', 'Jl. Jend. Ryacudu (Jalur II Korpri) No. 24D, Kel. Way Dadi, Kec. Sukarame, Kota Bandar Lampung, Lampung'),
('sharelok_url', 'https://share.google/JOV0Cs9su804gj0VG'),
('maps_embed_url', 'https://maps.google.com/maps?q=Jl.%20Jend.%20Ryacudu%20No.%2024D%20Way%20Dadi%20Sukarame%20Bandar%20Lampung&t=&z=16&ie=UTF8&iwloc=&output=embed'),
('company_vision', 'Menjadi penyedia penyelenggara layanan biro wisata, Haji dan Umroh yang profesional, handal, dan terpercaya.'),
('company_missions', 'Menyelenggarakan perjalanan wisata, Haji dan Umroh dengan kualitas layanan terbaik serta bersahabat menuju kemabruran.\nMengembangkan wisata, Haji dan Umroh sebagai alternatif perjalanan yang memiliki nilai manfaat ibadah dan mendekatkan diri kepada Allah SWT.\nMenjadi biro perjalanan yang berkelanjutan serta menjadi salah satu perusahaan jasa yang bermanfaat dan memiliki nilai kualitas tinggi.\nMengembangkan layanan penjualan tiket guna mendukung bisnis utama perusahaan.'),
('haji_hero_title', 'Mau Ibadah Haji Tanpa Harus Menunggu Puluhan Tahun?'),
('haji_hero_subtitle', 'Wujudkan impian ibadah Haji bersama PT. DMS TOUR & TRAVEL dengan pelayanan terbaik, porsi resmi Kemenag, dan penuh kenyamanan.'),
('haji_seat_title', 'Amankan Porsi Haji Khusus Anda Mulai Sekarang'),
('haji_seat_subtitle', 'Wujudkan impian ke Baitullah bersama keluarga dengan skema pendaftaran resmi dan transparan dalam mata uang Rupiah (IDR).'),
('haji_included', 'Tiket Penerbangan PP Saudia Airlines / Garuda Indonesia\nBimbingan Manasik & hotel transit sebelum berangkat\nHotel Bintang 5 di Makkah & Madinah + Apartemen Transit Aziziyah\nMakan Fullboard 3x sehari menu Nusantara\nMaktab Armina VIP Grade A (dekat Jamarat)\nKomponen biaya & pendaftaran porsi sistem Siskopatuh / e-Hajj\nTransportasi Kereta Cepat Haramain & Bus Hajj Charter\nTour Leader, Pembimbing Ibadah, Dokter & Muthawif\nAsuransi Kesehatan & Perjalanan Haji\nPerlengkapan Koper, Tas, Kain Ihram/Mukena & Free City Tour Thaif'),
('haji_excluded', 'Tiket penerbangan domestik dari/ke bandara keberangkatan\nKelebihan bagasi (excess baggage) sesuai ketentuan maskapai\nPengeluaran pribadi (laundry, telepon, minibar, dll)\nLayanan kursi roda & jasa pendorong khusus\nBiaya administrasi pindah PIN PIHK & pengurusan dokumen pribadi\nUpgrade tiket pesawat ke Business Class atau upgrade kamar transit\nDAM Haji / Qurban & agenda tour di luar program resmi'),
('haji_payment_step1', 'Setoran Awal Porsi Resmi (mulai Rp 75.000.000 / pax)'),
('haji_payment_step2', 'Pelunasan 1-2 Tahun Sebelum Keberangkatan')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

-- 6. Guides / Pembimbing Table
CREATE TABLE IF NOT EXISTS guides (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  role_title VARCHAR(150) DEFAULT 'Pembimbing Ibadah Bersertifikat',
  photo_url VARCHAR(255) DEFAULT '/guides/ustaz-1.jpg',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO guides (name, role_title, photo_url, is_active) VALUES
('Ust. H. Ahmad Fauzi, Lc.', 'Pembimbing Ibadah Bersertifikat', '/guides/ustaz-1.jpg', 1),
('Ust. Muhamad Husein', 'Muthawif & Tour Leader', '/guides/ustaz-2.jpg', 1),
('Ust. Teguh Purwanto, Lc.', 'Pembimbing Manasik & Ibadah', '/guides/ustaz-3.jpg', 1),
('Ust. H. Romli Mustofa', 'Pembimbing Haji Khusus', '/guides/ustaz-4.jpg', 1);

-- 7. Services / Layanan Table
CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  subtitle VARCHAR(200) DEFAULT '',
  image_url VARCHAR(255) DEFAULT '/images/hero-kaaba.jpg',
  link_url VARCHAR(200) DEFAULT '/paket-umroh',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO services (title, subtitle, image_url, link_url, is_active) VALUES
('Umroh Reguler & VIP', 'Bimbingan Sesuai Sunnah & Hotel Dekat Masjid', '/images/hero-kaaba.jpg', '/paket-umroh', 1),
('Haji Khusus & Furoda', 'Porsi Resmi Kemenag • Maktab VIP Grade A', '/images/haji-vip.jpg', '/paket-haji-khusus', 1),
('Wisata Halal Dunia', 'Turki, Aqsha, Dubai & Eropa Bersama Keluarga', '/images/umroh-turki.jpg', '/paket-umroh', 1),
('Layanan Tiket & Visa', 'Pengurusan Tiket Pesawat, Visa & Manasik', '/images/madinah-nabawi.jpg', '/hubungi-kami', 1);

-- 8. Reasons / Alasan Memilih Table
CREATE TABLE IF NOT EXISTS reasons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description VARCHAR(255) NOT NULL,
  icon_name VARCHAR(50) DEFAULT 'ShieldCheck',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO reasons (title, description, icon_name, is_active) VALUES
('Berizin Resmi Kemenag RI', 'Terdaftar resmi PPIU U.17 Tahun 2022 & terintegrasi sistem Siskopatuh.', 'ShieldCheck', 1),
('Jadwal & Biaya Transparan', 'Kepastian jadwal keberangkatan tanpa ada biaya tersembunyi.', 'CheckCircle2', 1),
('Hotel Dekat Pelataran', 'Pilihan akomodasi bintang 4 & 5 yang nyaman di Makkah dan Madinah.', 'Building2', 1),
('Bimbingan Muthawif Berpengalaman', 'Didampingi ustadz pembimbing bersertifikat sejak manasik hingga Tanah Suci.', 'HeartHandshake', 1),
('Penerbangan Terpercaya', 'Menggunakan maskapai terbaik Saudia Airlines, Garuda Indonesia & Turkish Airlines.', 'Plane', 1),
('Pelayanan Ramah & Amanah', 'Tim profesional siap melayani kebutuhan jamaah dan lansia dengan sepenuh hati.', 'Award', 1);

-- Sample Inquiries
INSERT INTO inquiries (full_name, phone, email, package_title, inquiry_type, pax_count, message, status) VALUES
('Budi Santoso', '081234567890', 'budi@example.com', 'Umroh Reguler Berkah Awal Musim', 'pendaftaran', 2, 'Mohon info jadwal keberangkatan terdekat dari Bandar Lampung untuk 2 orang.', 'new'),
('Rina Marlina', '081398765432', 'rina@example.com', 'Haji Khusus VIP Grade A (PIHK Resmi)', 'haji_khusus', 2, 'Ingin konsultasi setoran awal porsi Haji Khusus dan estimasi keberangkatan.', 'contacted');
