const express = require('express');
const router = express.Router();
const c = require('../controllers/walletLinkController');
const verifyRoles = require('../middlewares/verifyRoles');
const verifyVaultKey = require('../middlewares/verifyVaultKey');

// User
router.post('/', c.handleLinkWallet);
router.get('/mine', c.handleGetMyWallets);
router.put('/:id/primary', c.handleSetPrimary);
router.delete('/:id', c.handleDelete);

// Admin — all admin wallet operations require vault key
router.get('/all', verifyRoles('Admin'), verifyVaultKey, c.handleGetAllWallets);
router.get('/admin/:id', verifyRoles('Admin'), verifyVaultKey, c.handleGetWalletAdmin);
router.put('/:id/status', verifyRoles('Admin'), verifyVaultKey, c.handleUpdateStatus);

module.exports = router;
