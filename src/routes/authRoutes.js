const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { loginSchema } = require('../validators/schemas');

router.post('/login', validate(loginSchema, 'body'), (req, res, next) => authController.login(req, res, next));
router.get('/me', authMiddleware, (req, res) => authController.getMe(req, res));

module.exports = router;