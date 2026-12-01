const express = require('express');
const router = express.Router();
const c = require('../controllers/fourOOneKController');
const verifyRoles = require('../middlewares/verifyRoles');

// User
router.post('/', c.handleCreateApplication);
router.get('/mine', c.handleGetMyApplications);

// Admin
router.get('/all', verifyRoles('Admin'), c.handleGetAllApplications);
router.put('/:id/status', verifyRoles('Admin'), c.handleUpdateStatus);
router.delete('/:id', verifyRoles('Admin'), c.handleDelete);

module.exports = router;
