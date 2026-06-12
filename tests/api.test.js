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

  test('POST /api/auth/login - field kosong', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'testadmin' });
    expect(res.statusCode).toBe(400);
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

describe('Transaction API', () => {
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

  test('POST /api/transactions - produk tidak valid', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tanggal_transaksi: '2024-01-15T10:00:00',
        jenis_produk: 'Produk Tidak Ada',
        quantitas: 1,
        tipe_pembayaran: 'Cash',
      });
    expect(res.statusCode).toBe(400);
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
  });

  test('POST /api/transactions - tanpa auth', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .send({ tanggal_transaksi: '2024-01-15T10:00:00', jenis_produk: 'Oli', quantitas: 1, tipe_pembayaran: 'Cash' });
    expect(res.statusCode).toBe(401);
  });
});
