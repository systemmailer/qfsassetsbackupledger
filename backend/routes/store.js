const express = require('express');
const router = express.Router();
const c = require('../controllers/storeController');
const o = require('../controllers/storeOrderController');
const verifyJwt = require('../middlewares/verifyJwt');
const verifyRoles = require('../middlewares/verifyRoles');

// Public — no auth required
router.get('/', c.handleGetActiveProducts);
router.get('/product/:id', c.handleGetProduct);

// Admin — apply JWT + role inline since this router is mounted before global verifyJwt
router.post('/', verifyJwt, verifyRoles('Admin'), c.handleCreateProduct);
router.get('/all', verifyJwt, verifyRoles('Admin'), c.handleGetAllProducts);
router.put('/:id', verifyJwt, verifyRoles('Admin'), c.handleUpdateProduct);
router.delete('/:id', verifyJwt, verifyRoles('Admin'), c.handleDeleteProduct);

// Orders — user routes
router.post('/orders', verifyJwt, o.handleCreateOrder);
router.get('/orders/mine', verifyJwt, o.handleGetMyOrders);

// Orders — admin routes
router.get('/orders/all', verifyJwt, verifyRoles('Admin'), o.handleGetAllOrders);
router.put('/orders/:id/status', verifyJwt, verifyRoles('Admin'), o.handleUpdateStatus);

module.exports = router;
