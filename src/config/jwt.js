require('dotenv').config();

module.exports = {
  JWT_SECRET: process.env.JWT_SECRET || 'widya-secret-key-2024',
  JWT_EXPIRES_IN: '24h',
};
