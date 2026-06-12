const { customAlphabet } = require('nanoid');
const transactionModel = require('../models/transactionModel');

const nanoid = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 8);

const PRODUCT_PRICES = { 'Oli': 20000, 'Tambal Ban': 10000, 'Asuransi': 15000 };
const VALID_PAYMENT_TYPES = ['Gopay', 'e-money', 'Shopee', 'Cash'];

class TransactionService {
  generateKode() { return `T-${nanoid()}`; }

  validateProduct(jenis_produk) {
    if (!PRODUCT_PRICES[jenis_produk]) throw new Error(`Jenis produk tidak valid. Pilihan: ${Object.keys(PRODUCT_PRICES).join(', ')}`);
    return PRODUCT_PRICES[jenis_produk];
  }

  validatePayment(tipe_pembayaran) {
    if (!VALID_PAYMENT_TYPES.includes(tipe_pembayaran)) throw new Error(`Tipe pembayaran tidak valid. Pilihan: ${VALID_PAYMENT_TYPES.join(', ')}`);
  }

  async getAll(filters) { return transactionModel.findAll(filters); }

  async getById(id) {
    const trx = await transactionModel.findById(id);
    if (!trx) throw new Error('Transaksi tidak ditemukan');
    return trx;
  }

  async create({ tanggal_transaksi, jenis_produk, quantitas, tipe_pembayaran }) {
    const harga_satuan = this.validateProduct(jenis_produk);
    this.validatePayment(tipe_pembayaran);
    if (!quantitas || quantitas < 1) throw new Error('Quantitas harus minimal 1');
    if (!tanggal_transaksi) throw new Error('Tanggal transaksi wajib diisi');
    const kode = this.generateKode();
    const total_harga = harga_satuan * quantitas;
    return transactionModel.create({ kode, tanggal_transaksi, jenis_produk, quantitas, harga_satuan, total_harga, tipe_pembayaran });
  }

  async update(id, { tanggal_transaksi, jenis_produk, quantitas, tipe_pembayaran }) {
    await this.getById(id);
    const harga_satuan = this.validateProduct(jenis_produk);
    this.validatePayment(tipe_pembayaran);
    if (!quantitas || quantitas < 1) throw new Error('Quantitas harus minimal 1');
    if (!tanggal_transaksi) throw new Error('Tanggal transaksi wajib diisi');
    const total_harga = harga_satuan * quantitas;
    return transactionModel.update(id, { tanggal_transaksi, jenis_produk, quantitas, harga_satuan, total_harga, tipe_pembayaran });
  }

  async delete(id) {
    await this.getById(id);
    return transactionModel.delete(id);
  }
}

module.exports = new TransactionService();
