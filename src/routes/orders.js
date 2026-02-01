const express = require('express');
const router = express.Router();
const controller = require('../controllers/orderController');
const { authRequired, adminRequired } = require('../middlewares/auth');

router.post('/', authRequired, controller.create);
router.get('/', authRequired, controller.listForUser);
router.get('/:id/items', authRequired, controller.getOrderItems);

// admin
router.get('/admin/all', adminRequired, controller.listAll);
router.put('/admin/:id/status', adminRequired, controller.updateStatus);

module.exports = router;
