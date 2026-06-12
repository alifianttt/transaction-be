const authService = require('../services/authService');

class AuthController {
  async login(req, res, next) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Username dan password wajib diisi' });
      }

      const result = await authService.login(username, password);
      return res.json({ success: true, message: 'Login berhasil', data: result });
    } catch (err) {
      return res.status(401).json({ success: false, message: err.message });
    }
  }

  getMe(req, res) {
    return res.json({ success: true, data: req.user });
  }
}

module.exports = new AuthController();
