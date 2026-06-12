require('dotenv').config();
const bcrypt = require('bcryptjs');
const { get, run, initSchema, pool } = require('../config/database');

async function seed() {
  await initSchema();

  const existing = await get('SELECT 1 FROM users WHERE username = $1', ['admin']);
  if (existing) {
    console.log('ℹ️  User admin sudah ada, skip seeding.');
    await pool.end();
    return;
  }

  const hashedPassword = await bcrypt.hash('admin123', 10);
  await run('INSERT INTO users (username, password) VALUES ($1, $2)', ['admin', hashedPassword]);

  console.log('✅ User default berhasil dibuat:');
  console.log('   Username : admin');
  console.log('   Password : admin123');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed error:', err.message);
  process.exit(1);
});
