# SiPede — Sistem Pengaduan dan Layanan Warga

SiPede (Sistem Pengaduan dan Layanan Warga) merupakan aplikasi berbasis web untuk memfasilitasi masyarakat Desa Gedangrowo dalam menyampaikan pengaduan, memantau perkembangan penanganan laporan, dan melihat informasi transparansi publik.

## Fitur Utama

### Warga
- Membuat pengaduan tanpa harus datang langsung ke kantor desa.
- Melacak pengaduan menggunakan kode tiket.
- Melihat status dan riwayat penanganan pengaduan.
- Memberikan dukungan (vote) pada pengaduan.
- Melihat statistik dan informasi pengaduan publik.

### Admin
- Mengelola data pengaduan warga.
- Memperbarui status dan prioritas pengaduan.
- Mengelola publikasi pengaduan.
- Menambahkan riwayat dan dokumentasi penanganan.
- Mengelola data pengguna.
- Mengatur informasi sistem.

## Teknologi

- Frontend: React.js
- Backend: Node.js dan Express.js
- Database: PostgreSQL
- API Testing: Postman
- Version Control: Git dan GitHub

## Struktur Folder

```text
sipede-website/
├── SiPede-React-main/
│   ├── public/
│   ├── src/
│   └── package.json
├── sipede-backend/
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── sipede_db.sql
├── .gitignore
└── README.md
```

## Persyaratan

Pastikan sudah menginstal:
- Node.js dan npm
- PostgreSQL
- Git

## Cara Instalasi

### 1. Clone Repository

```bash
git clone https://github.com/nazzalaariskyy/sipede-website.git
cd sipede-website
```

### 2. Import Database

Buat database PostgreSQL dengan nama `sipededb`, kemudian import file `sipede_db.sql` menggunakan pgAdmin.

### 3. Menjalankan Backend

Masuk ke folder backend:

```bash
cd sipede-backend
npm install
```

Salin `.env.example` menjadi `.env`, kemudian sesuaikan konfigurasi database dan JWT.

Jalankan backend:

```bash
node server.js
```

Backend berjalan pada:

```text
https://sipede-website-xb6t.vercel.app
```

### 4. Menjalankan Frontend

Buka terminal baru dari folder utama repository:

```bash
cd SiPede-React-main
npm install
npm start
```

Frontend berjalan pada:

```text
http://localhost:3000
```

Pastikan backend dan PostgreSQL sudah berjalan sebelum menggunakan aplikasi.

## Database

File database tersedia pada:

```text
sipede_db.sql
```

## Pengembang

Dikembangkan oleh Kelompok 18 sebagai proyek pengembangan sistem informasi pengaduan dan layanan warga Desa Gedangrowo.