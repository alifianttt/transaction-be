const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const authMiddleware = require('../middlewares/auth');

router.use(authMiddleware);

router.get('/', (req, res, next) => transactionController.getAll(req, res, next));
router.get('/:id', (req, res, next) => transactionController.getById(req, res, next));
router.post('/', (req, res, next) => transactionController.create(req, res, next));
router.put('/:id', (req, res, next) => transactionController.update(req, res, next));
router.delete('/:id', (req, res, next) => transactionController.delete(req, res, next));

module.exports = router;
