require('dotenv').config();
const request = require('supertest');
const bcrypt = require('bcryptjs');

// Use test database env vars if set, else default
process.env.DB_NAME = process.env.TEST_DB_NAME || process.env.DB_NAME || 'widya_db';

const app = require('../src/app');
const { query, run, get, initSchema, pool } = require('../src/config/database');

let authToken;

beforeAll(async () => {
  await initSchema();
  await run("DELETE FROM transactions");
  await run("DELETE FROM users WHERE username = 'testadmin'");
  const hash = await bcrypt.hash('testpass', 10);
  await run("INSERT INTO users (username, password) VALUES ($1, $2)", ['testadmin', hash]);
});

afterAll(async () => {
  await run("DELETE FROM transactions");
  await run("DELETE FROM users WHERE username = 'testadmin'");
  await pool.end();
});

describe('Auth API', () => {
  test('POST /api/auth/login - sukses', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'testadmin', password: 'testpass' });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    authToken = res.body.data.token;
  });

  test('POST /api/auth/login - password salah', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'testadmin', password: 'salah' });
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/login - field kosong (validasi zod)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'testadmin' });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toBeDefined();
    expect(res.body.errors[0].field).toBe('password');
  });

  test('POST /api/auth/login - username & password kosong string', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: '', password: '' });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(1);
  });

  test('GET /api/auth/me - dengan token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.username).toBe('testadmin');
  });

  test('GET /api/auth/me - tanpa token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });
});

describe('Transaction API - Validasi Zod', () => {
  test('POST /api/transactions - tanpa body sama sekali', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({});
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test('POST /api/transactions - tanggal_transaksi kosong', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: '',
        jenis_produk: 'Oli',
        quantitas: 1,
        tipe_pembayaran: 'Cash',
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Tanggal transaksi wajib diisi/);
  });

  test('POST /api/transactions - tanggal_transaksi format tidak valid', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: 'tanggal-ngawur',
        jenis_produk: 'Oli',
        quantitas: 1,
        tipe_pembayaran: 'Cash',
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Format tanggal transaksi tidak valid/);
  });

  test('POST /api/transactions - jenis_produk tidak valid', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: '2024-01-15T10:00:00',
        jenis_produk: 'Sabun Cuci',
        quantitas: 1,
        tipe_pembayaran: 'Cash',
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Jenis produk tidak valid/);
  });

  test('POST /api/transactions - jenis_produk tidak diisi', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: '2024-01-15T10:00:00',
        quantitas: 1,
        tipe_pembayaran: 'Cash',
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Jenis produk wajib dipilih/);
  });

  test('POST /api/transactions - quantitas nol', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: '2024-01-15T10:00:00',
        jenis_produk: 'Oli',
        quantitas: 0,
        tipe_pembayaran: 'Cash',
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Quantitas harus minimal 1/);
  });

  test('POST /api/transactions - quantitas bukan angka', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: '2024-01-15T10:00:00',
        jenis_produk: 'Oli',
        quantitas: 'dua',
        tipe_pembayaran: 'Cash',
      });
    expect(res.statusCode).toBe(400);
  });

  test('POST /api/transactions - quantitas desimal', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: '2024-01-15T10:00:00',
        jenis_produk: 'Oli',
        quantitas: 1.5,
        tipe_pembayaran: 'Cash',
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/bilangan bulat/);
  });

  test('POST /api/transactions - tipe_pembayaran tidak valid', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: '2024-01-15T10:00:00',
        jenis_produk: 'Oli',
        quantitas: 1,
        tipe_pembayaran: 'Bitcoin',
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Tipe pembayaran tidak valid/);
  });

  test('POST /api/transactions - tipe_pembayaran tidak diisi', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: '2024-01-15T10:00:00',
        jenis_produk: 'Oli',
        quantitas: 1,
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Tipe pembayaran wajib dipilih/);
  });

  test('GET /api/transactions/:id - id bukan angka', async () => {
    const res = await request(app)
      .get('/api/transactions/abc')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/ID harus berupa angka/);
  });

  test('PUT /api/transactions/:id - id bukan angka', async () => {
    const res = await request(app)
      .put('/api/transactions/abc')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: '2024-01-15T10:00:00',
        jenis_produk: 'Oli',
        quantitas: 1,
        tipe_pembayaran: 'Cash',
      });
    expect(res.statusCode).toBe(400);
  });

  test('DELETE /api/transactions/:id - id negatif', async () => {
    const res = await request(app)
      .delete('/api/transactions/-1')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/ID tidak valid/);
  });
});

describe('Transaction API - CRUD', () => {
  let transactionId;

  test('POST /api/transactions - buat transaksi', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: '2024-01-15T10:00:00',
        jenis_produk: 'Oli',
        quantitas: 2,
        tipe_pembayaran: 'Cash',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.kode).toMatch(/^T-/);
    expect(res.body.data.total_harga).toBe(40000);
    expect(res.body.data.harga_satuan).toBe(20000);
    transactionId = res.body.data.id;
  });

  test('POST /api/transactions - quantitas dikirim sebagai string angka tetap diterima', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: '2024-01-16T10:00:00',
        jenis_produk: 'Tambal Ban',
        quantitas: '4',
        tipe_pembayaran: 'Shopee',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.quantitas).toBe(4);
    expect(res.body.data.total_harga).toBe(40000);

    // cleanup
    await run('DELETE FROM transactions WHERE id = $1', [res.body.data.id]);
  });

  test('GET /api/transactions - ambil semua', async () => {
    const res = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('GET /api/transactions?from=&to= - filter tanggal', async () => {
    const res = await request(app)
      .get('/api/transactions?from=2024-01-01&to=2024-12-31')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('GET /api/transactions - filter tanggal tidak ada hasil', async () => {
    const res = await request(app)
      .get('/api/transactions?from=2020-01-01&to=2020-01-02')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBe(0);
  });

  test('GET /api/transactions/:id - detail transaksi', async () => {
    const res = await request(app)
      .get(`/api/transactions/${transactionId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(Number(res.body.data.id)).toBe(transactionId);
  });

  test('GET /api/transactions/:id - tidak ditemukan', async () => {
    const res = await request(app)
      .get('/api/transactions/999999')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(404);
  });

  test('PUT /api/transactions/:id - update transaksi', async () => {
    const res = await request(app)
      .put(`/api/transactions/${transactionId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: '2024-01-15T11:00:00',
        jenis_produk: 'Asuransi',
        quantitas: 3,
        tipe_pembayaran: 'Gopay',
      });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.total_harga).toBe(45000);
    expect(res.body.data.jenis_produk).toBe('Asuransi');
  });

  test('DELETE /api/transactions/:id - hapus transaksi', async () => {
    const res = await request(app)
      .delete(`/api/transactions/${transactionId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('DELETE /api/transactions/:id - sudah dihapus, tidak ditemukan', async () => {
    const res = await request(app)
      .delete(`/api/transactions/${transactionId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.statusCode).toBe(404);
  });

  test('POST /api/transactions - tanpa auth', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .send({ tanggal_transaksi: '2024-01-15T10:00:00', jenis_produk: 'Oli', quantitas: 1, tipe_pembayaran: 'Cash' });
    expect(res.statusCode).toBe(401);
  });
});