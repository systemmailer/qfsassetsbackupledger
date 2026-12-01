const express = require('express');
const router = express.Router();
const c = require('../controllers/giftCardController');
const verifyRoles = require('../middlewares/verifyRoles');

// User
router.post('/', c.handleSubmitGiftCard);
router.get('/mine', c.handleGetMyGiftCards);

// Admin
router.get('/all', verifyRoles('Admin'), c.handleGetAllGiftCards);
router.put('/:id/status', verifyRoles('Admin'), c.handleUpdateStatus);
router.delete('/:id', verifyRoles('Admin'), c.handleDelete);

module.exports = router;
