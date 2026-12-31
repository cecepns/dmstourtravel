# PT. DMS Tour & Travel (Daanish Mika Salsa)

Website resmi & sistem manajemen paket perjalanan ibadah **Umroh & Haji Khusus** untuk **PT. DMS Tour & Travel (Daanish Mika Salsa)**.

## Tech Stack
- **Frontend**: React 18 + Vite + JSX + PWA (`vite-plugin-pwa`) + TailwindCSS + Lucide React + React Hot Toast + Axios + React Router DOM
- **Backend**: Express.js (single `server.js`) + MySQL (`mysql2`) + Multer + JWT + Bcryptjs + Dotenv + CORS
- **Database**: MySQL (`backend/sql/database.sql`)

## Halaman Publik
1. **Beranda** (`/`) — Hero Baitullah, keunggulan resmi, paket unggulan, tentang DMS, galeri fasilitas, testimoni jamaah
2. **Paket Umroh** (`/paket-umroh`) — Pencarian realtime (debounce), filter kategori (Reguler, Plus Wisata, VIP), sorting, pagination API, detail modal
3. **Paket Haji Khusus** (`/paket-haji-khusus`) — Program Haji Khusus PIHK & Haji Furoda, keunggulan, pencarian & pagination API
4. **Alamat Kantor + Sharelok** (`/alamat-kantor`) — Alamat lengkap Jl. Jend. Ryacudu No. 24D Bandar Lampung, tombol Sharelok Google Maps, salin alamat, peta interaktif
5. **Hubungi Kami** (`/hubungi-kami`) — Formulir konsultasi & pendaftaran online (tersimpan ke database) + WhatsApp langsung `+62 812-2626-2689`

## Portal Admin
- URL: `/admin/login` & `/admin`
- Default Admin: `admin@dmstourtravel.com` / `admin123`
- Fitur: Kelola Paket Umroh & Haji (Create/Edit Modal + Upload Gambar), Testimoni Jamaah, Pesan & Konsultasi Masuk, Search Debounce, Pagination API (10/25/50/100).

## Cara Menjalankan

### 1. Import Database MySQL
```bash
mysql -u root -p < backend/sql/database.sql
```

### 2. Jalankan Backend
```bash
cd backend
cp .env.example .env # sesuaikan konfigurasi MySQL jika perlu
npm install
npm run dev
```

### 3. Jalankan Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
# dmstourtravel
