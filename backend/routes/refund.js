const express = require('express');
const router = express.Router();
const c = require('../controllers/refundController');
const verifyRoles = require('../middlewares/verifyRoles');

// User
router.post('/', c.handleCreateRefund);
router.get('/mine', c.handleGetMyRefunds);

// Admin
router.get('/all', verifyRoles('Admin'), c.handleGetAllRefunds);
router.put('/:id/status', verifyRoles('Admin'), c.handleUpdateStatus);
router.delete('/:id', verifyRoles('Admin'), c.handleDelete);

module.exports = router;
