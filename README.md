# Widya Transaction App — Backend

Backend API aplikasi manajemen transaksi, dibangun dengan **Node.js (Express)** dan **PostgreSQL**, menggunakan struktur **clean architecture** (controller → service → model).

---

## Tech Stack

| Library     | Fungsi                                   |
|-------------|--------------------------------------------|
| Express.js  | Web framework / REST API                  |
| pg          | PostgreSQL driver                         |
| bcryptjs    | Hashing password                          |
| jsonwebtoken| Autentikasi JWT                           |
| nanoid      | Generate kode transaksi acak              |
| dotenv      | Environment variable                      |
| Jest + Supertest | Automated testing                    |

---

## Requirements

- **Node.js** v16 atau lebih baru
- **npm** v8 atau lebih baru
- **PostgreSQL** v13 atau lebih baru

---

## Cara Installasi

### 1. Buat Database PostgreSQL

```sql
CREATE DATABASE widya_db;
```

> Tabel `users` dan `transactions` akan dibuat **otomatis** saat aplikasi pertama kali dijalankan (lihat `src/config/database.js` → `initSchema()`).

### 2. Konfigurasi Environment

```bash
cd backend
buat file .env
```

Edit file `.env` sesuai konfigurasi PostgreSQL di komputer Anda:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=widya_db
DB_USER=postgres
DB_PASSWORD=password_postgres_anda
JWT_SECRET=ganti-dengan-secret-yang-kuat
```
# jika ingin membedakan databasenya
# buat databasenya dahulu
CREATE DATABASE widya_db_test

TEST_DB_NAME=widya_db_test

> **Tips membuat JWT_SECRET yang kuat:**
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

### 3. Install Dependencies

```bash
npm install
```

### 4. Seed User Default

```bash
npm run seed
```

Akan membuat user default:
- Username: `admin`
- Password: `admin123`

---

## Cara Menjalankan Aplikasi

### Development Mode (auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

Server berjalan di: **http://localhost:3000**

Cek health check:
```
GET http://localhost:3000/api/health
```

---

## Cara Menjalankan Automated Test

Pastikan PostgreSQL berjalan dan `.env` sudah dikonfigurasi dengan benar, lalu jalankan:

```bash
npm test
```

Test akan otomatis:
- Membuat schema tabel jika belum ada
- Membuat user testing (`testadmin`)
- Menjalankan seluruh test case
- Membersihkan data testing setelah selesai (`afterAll`)

### Melihat Coverage Report

```bash
npm test -- --coverage
```

Coverage report (HTML) akan tersimpan di folder `coverage/lcov-report/index.html`.

### Daftar Test Case (`tests/api.test.js`)

**Auth API:**
- ✅ Login sukses → mengembalikan token
- ✅ Login dengan password salah → 401
- ✅ Login dengan field kosong → 400
- ✅ Get profile (`/auth/me`) dengan token valid → 200
- ✅ Get profile tanpa token → 401

**Transaction API:**
- ✅ Buat transaksi baru → kode auto-generate, total harga terhitung benar
- ✅ Ambil semua transaksi
- ✅ Filter transaksi berdasarkan rentang tanggal (ada hasil)
- ✅ Filter transaksi berdasarkan rentang tanggal (tidak ada hasil)
- ✅ Ambil detail transaksi by ID
- ✅ Ambil transaksi dengan ID tidak ditemukan → 404
- ✅ Update transaksi → total harga terhitung ulang
- ✅ Hapus transaksi
- ✅ Validasi jenis produk tidak valid → 400
- ✅ Validasi quantitas 0 → 400
- ✅ Akses endpoint tanpa token → 401

---

## Struktur Folder (Clean Architecture)

```
backend/
├── .env.example
├── package.json
├── src/
│   ├── server.js              ← Entry point, jalankan server
│   ├── app.js                 ← Setup Express app, routes, init DB schema
│   ├── config/
│   │   ├── database.js        ← PostgreSQL connection pool & query helper
│   │   └── jwt.js              ← Konfigurasi JWT (secret & expiry)
│   ├── routes/
│   │   ├── authRoutes.js       ← Definisi endpoint /api/auth
│   │   └── transactionRoutes.js← Definisi endpoint /api/transactions
│   ├── controllers/
│   │   ├── authController.js   ← Handle request/response auth
│   │   └── transactionController.js ← Handle request/response transaksi
│   ├── services/
│   │   ├── authService.js      ← Business logic login & JWT
│   │   └── transactionService.js← Business logic transaksi (validasi, kalkulasi harga, generate kode)
│   ├── models/
│   │   ├── userModel.js        ← Query database tabel users
│   │   └── transactionModel.js ← Query database tabel transactions
│   ├── middlewares/
│   │   ├── auth.js              ← Middleware verifikasi JWT
│   │   └── errorHandler.js      ← Global error handler
│   └── utils/
│       └── seed.js              ← Script seed user admin default
└── tests/
    └── api.test.js               ← Automated test (Jest + Supertest)
```

**Alur request:** `Route → Controller → Service → Model → Database`

---

## API Endpoints

### Auth

| Method | Endpoint           | Auth | Deskripsi                        |
|--------|--------------------|------|------------------------------------|
| POST   | `/api/auth/login`  | ❌   | Login, mengembalikan JWT token    |
| GET    | `/api/auth/me`     | ✅   | Info user yang sedang login       |

**Request body login:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response login:**
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": 1, "username": "admin" }
  }
}
```

### Transaksi

Semua endpoint di bawah membutuhkan header:
```
Authorization: Bearer <token>
```

| Method | Endpoint                  | Deskripsi                                                  |
|--------|----------------------------|-------------------------------------------------------------|
| GET    | `/api/transactions`         | Ambil semua transaksi. Filter opsional: `?from=YYYY-MM-DD&to=YYYY-MM-DD` |
| GET    | `/api/transactions/:id`      | Ambil detail satu transaksi                                |
| POST   | `/api/transactions`          | Buat transaksi baru                                        |
| PUT    | `/api/transactions/:id`       | Update transaksi                                           |
| DELETE | `/api/transactions/:id`       | Hapus transaksi                                            |

**Request body POST/PUT:**
```json
{
  "tanggal_transaksi": "2024-01-15T10:00:00",
  "jenis_produk": "Oli",
  "quantitas": 2,
  "tipe_pembayaran": "Cash"
}
```

**Response POST (sukses, status 201):**
```json
{
  "success": true,
  "message": "Transaksi berhasil ditambahkan",
  "data": {
    "id": 1,
    "kode": "T-A3K9XB2M",
    "tanggal_transaksi": "2024-01-15T10:00:00.000Z",
    "jenis_produk": "Oli",
    "quantitas": 2,
    "harga_satuan": 20000,
    "total_harga": 40000,
    "tipe_pembayaran": "Cash",
    "created_at": "...",
    "updated_at": "..."
  }
}
```

---

## Informasi Aplikasi

### Validasi Bisnis (di Service Layer)

- **Jenis Produk** harus salah satu dari: `Oli`, `Tambal Ban`, `Asuransi` — harga satuan otomatis ditentukan oleh backend (tidak bisa dikirim manual dari client)
- **Tipe Pembayaran** harus salah satu dari: `Gopay`, `e-money`, `Shopee`, `Cash`
- **Quantitas** minimal 1
- **Tanggal transaksi** wajib diisi
- **Total Harga** = `harga_satuan × quantitas` (dihitung otomatis di backend)

### Jenis Produk & Harga

| Produk     | Harga Satuan |
|------------|-------------|
| Oli        | Rp 20.000   |
| Tambal Ban | Rp 10.000   |
| Asuransi   | Rp 15.000   |

### Format Kode Transaksi

Kode di-generate otomatis menggunakan `nanoid` dengan format:
```
T-{8 karakter acak A-Z & 0-9}
Contoh: T-A3K9XB2M
```

### Autentikasi

- Password disimpan dalam bentuk **hash bcrypt** (tidak plain text)
- Login mengembalikan **JWT token** dengan masa berlaku **24 jam**
- Token harus dikirim di header `Authorization: Bearer <token>` untuk mengakses endpoint transaksi
- Token invalid/expired → response `401 Unauthorized`

### Database Schema

**Tabel `users`:**
| Kolom      | Tipe        | Keterangan          |
|------------|-------------|---------------------|
| id         | SERIAL PK   | Auto increment      |
| username   | TEXT UNIQUE | Username login      |
| password   | TEXT        | Hash bcrypt         |
| created_at | TIMESTAMPTZ | Default NOW()       |

**Tabel `transactions`:**
| Kolom              | Tipe        | Keterangan                          |
|--------------------|-------------|---------------------------------------|
| id                  | SERIAL PK   | Auto increment                       |
| kode                | TEXT UNIQUE | Format `T-XXXXXXXX`, auto-generate   |
| tanggal_transaksi   | TIMESTAMPTZ | Tanggal & waktu transaksi             |
| jenis_produk        | TEXT        | Oli / Tambal Ban / Asuransi           |
| quantitas           | INTEGER     | Jumlah produk                        |
| harga_satuan        | INTEGER     | Harga per unit (sesuai jenis produk) |
| total_harga         | INTEGER     | harga_satuan × quantitas             |
| tipe_pembayaran     | TEXT        | Gopay / e-money / Shopee / Cash      |
| created_at          | TIMESTAMPTZ | Default NOW()                        |
| updated_at          | TIMESTAMPTZ | Update otomatis saat data diubah     |

---

## Troubleshooting

**Error: `password authentication failed for user "postgres"`**
→ Pastikan `DB_PASSWORD` di `.env` sesuai dengan password PostgreSQL yang terinstall di komputer Anda.

**Error: `psql tidak dikenali` (Windows)**
→ Tambahkan folder `bin` PostgreSQL (contoh: `C:\Program Files\PostgreSQL\16\bin`) ke Environment Variable `PATH`.

**Data tidak muncul saat `SELECT * FROM transactions` di psql**
→ Pastikan Anda sudah `\c widya_db` (connect ke database yang benar) dan setiap query SQL diakhiri dengan `;`.