const transactionService = require('../services/transactionService');

class TransactionController {
  async getAll(req, res, next) {
    try {
      const { from, to } = req.query;
      const data = await transactionService.getAll({ from, to });
      return res.json({ success: true, data });
    } catch (err) { next(err); }
  }

  async getById(req, res, next) {
    try {
      const data = await transactionService.getById(req.params.id);
      return res.json({ success: true, data });
    } catch (err) {
      return res.status(404).json({ success: false, message: err.message });
    }
  }

  async create(req, res, next) {
    try {
      const data = await transactionService.create(req.body);
      return res.status(201).json({ success: true, message: 'Transaksi berhasil ditambahkan', data });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  async update(req, res, next) {
    try {
      const data = await transactionService.update(req.params.id, req.body);
      return res.json({ success: true, message: 'Transaksi berhasil diperbarui', data });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  async delete(req, res, next) {
    try {
      await transactionService.delete(req.params.id);
      return res.json({ success: true, message: 'Transaksi berhasil dihapus' });
    } catch (err) {
      return res.status(404).json({ success: false, message: err.message });
    }
  }
}

module.exports = new TransactionController();