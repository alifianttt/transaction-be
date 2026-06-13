const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const authMiddleware = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { transactionSchema, idParamSchema, dateFilterSchema } = require('../validators/schemas');

router.use(authMiddleware);

router.get('/', validate(dateFilterSchema, 'query'), (req, res, next) => transactionController.getAll(req, res, next));
router.get('/:id', validate(idParamSchema, 'params'), (req, res, next) => transactionController.getById(req, res, next));
router.post('/', validate(transactionSchema, 'body'), (req, res, next) => transactionController.create(req, res, next));
router.put('/:id', validate(idParamSchema, 'params'), validate(transactionSchema, 'body'), (req, res, next) => transactionController.update(req, res, next));
router.delete('/:id', validate(idParamSchema, 'params'), (req, res, next) => transactionController.delete(req, res, next));

module.exports = router;