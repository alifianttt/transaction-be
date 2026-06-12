const { query, get, run } = require('../config/database');

class TransactionModel {
  async findAll({ from, to } = {}) {
    let sql = 'SELECT * FROM transactions';
    const params = [];
    let idx = 1;

    if (from && to) {
      sql += ` WHERE tanggal_transaksi::date >= $${idx++}::date AND tanggal_transaksi::date <= $${idx++}::date`;
      params.push(from, to);
    } else if (from) {
      sql += ` WHERE tanggal_transaksi::date >= $${idx++}::date`;
      params.push(from);
    } else if (to) {
      sql += ` WHERE tanggal_transaksi::date <= $${idx++}::date`;
      params.push(to);
    }

    sql += ' ORDER BY tanggal_transaksi DESC';
    return query(sql, params);
  }

  async findById(id) {
    return get('SELECT * FROM transactions WHERE id = $1', [id]);
  }

  async create({ kode, tanggal_transaksi, jenis_produk, quantitas, harga_satuan, total_harga, tipe_pembayaran }) {
    return get(
      `INSERT INTO transactions
         (kode, tanggal_transaksi, jenis_produk, quantitas, harga_satuan, total_harga, tipe_pembayaran)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [kode, tanggal_transaksi, jenis_produk, quantitas, harga_satuan, total_harga, tipe_pembayaran]
    );
  }

  async update(id, { tanggal_transaksi, jenis_produk, quantitas, harga_satuan, total_harga, tipe_pembayaran }) {
    return get(
      `UPDATE transactions
       SET tanggal_transaksi = $1, jenis_produk = $2, quantitas = $3,
           harga_satuan = $4, total_harga = $5, tipe_pembayaran = $6,
           updated_at = NOW()
       WHERE id = $7
       RETURNING *`,
      [tanggal_transaksi, jenis_produk, quantitas, harga_satuan, total_harga, tipe_pembayaran, id]
    );
  }

  async delete(id) {
    const result = await run('DELETE FROM transactions WHERE id = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = new TransactionModel();
