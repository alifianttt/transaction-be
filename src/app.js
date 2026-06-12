require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initSchema } = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API is running' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route tidak ditemukan' });
});

// Error handler
app.use(errorHandler);

// Init DB schema on startup
initSchema()
  .then(() => console.log('✅ Database schema initialized'))
  .catch((err) => console.error('❌ Schema init error:', err.message));

module.exports = app;
