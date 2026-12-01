const express = require('express');
const router = express.Router();
const c = require('../controllers/qfsAgencyController');
const verifyRoles = require('../middlewares/verifyRoles');

// User
router.post('/', c.handleCreateReport);
router.get('/mine', c.handleGetMyReports);

// Admin
router.get('/all', verifyRoles('Admin'), c.handleGetAllReports);
router.put('/:id/status', verifyRoles('Admin'), c.handleUpdateStatus);
router.delete('/:id', verifyRoles('Admin'), c.handleDelete);

module.exports = router;
