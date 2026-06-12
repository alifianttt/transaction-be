const { query, get, run } = require('../config/database');

class UserModel {
  async findByUsername(username) {
    return get('SELECT * FROM users WHERE username = $1', [username]);
  }

  async findById(id) {
    return get('SELECT id, username, created_at FROM users WHERE id = $1', [id]);
  }

  async create({ username, password }) {
    const result = await get(
      'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id, username',
      [username, password]
    );
    return result;
  }

  async exists(username) {
    const row = await get('SELECT 1 FROM users WHERE username = $1', [username]);
    return !!row;
  }
}

module.exports = new UserModel();
