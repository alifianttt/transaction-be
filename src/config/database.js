require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME     || 'widya_db',
  user:     process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL error:', err.message);
});

// Helper: run query and return all rows
async function query(sql, params = []) {
  const result = await pool.query(sql, params);
  return result.rows;
}

// Helper: get single row
async function get(sql, params = []) {
  const result = await pool.query(sql, params);
  return result.rows[0] || null;
}

// Helper: run INSERT/UPDATE/DELETE, return result
async function run(sql, params = []) {
  const result = await pool.query(sql, params);
  return result;
}

// Initialize tables (run on startup)
async function initSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id         SERIAL PRIMARY KEY,
      username   TEXT UNIQUE NOT NULL,
      password   TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS transactions (
      id               SERIAL PRIMARY KEY,
      kode             TEXT UNIQUE NOT NULL,
      tanggal_transaksi TIMESTAMPTZ NOT NULL,
      jenis_produk     TEXT NOT NULL,
      quantitas        INTEGER NOT NULL,
      harga_satuan     INTEGER NOT NULL,
      total_harga      INTEGER NOT NULL,
      tipe_pembayaran  TEXT NOT NULL,
      created_at       TIMESTAMPTZ DEFAULT NOW(),
      updated_at       TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}

module.exports = { pool, query, get, run, initSchema };
