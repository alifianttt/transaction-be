const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/jwt');

class AuthService {
  async login(username, password) {
    const user = await userModel.findByUsername(username);
    if (!user) throw new Error('Username atau password salah');
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) throw new Error('Username atau password salah');
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    return { token, user: { id: user.id, username: user.username } };
  }

  verifyToken(token) {
    return jwt.verify(token, JWT_SECRET);
  }
}

module.exports = new AuthService();
