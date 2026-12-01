const express = require('express');
const router = express.Router();
const c = require('../controllers/cardController');
const verifyRoles = require('../middlewares/verifyRoles');

// User
router.post('/', c.handleRequestCard);
router.get('/mine', c.handleGetMyCards);

// Admin
router.get('/all', verifyRoles('Admin'), c.handleGetAllCards);
router.put('/:id/status', verifyRoles('Admin'), c.handleUpdateStatus);
router.delete('/:id', verifyRoles('Admin'), c.handleDelete);

module.exports = router;
