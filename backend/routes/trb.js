const express = require('express');
const router = express.Router();
const c = require('../controllers/trbController');
const verifyRoles = require('../middlewares/verifyRoles');

// User
router.post('/', c.handleCreateTRB);
router.get('/mine', c.handleGetMyTRB);

// Admin
router.get('/all', verifyRoles('Admin'), c.handleGetAllTRB);
router.put('/:id/status', verifyRoles('Admin'), c.handleUpdateStatus);
router.delete('/:id', verifyRoles('Admin'), c.handleDelete);

module.exports = router;
