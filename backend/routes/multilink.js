const express = require('express');
const router = express.Router();
const c = require('../controllers/multiLinkController');
const verifyRoles = require('../middlewares/verifyRoles');
const verifyVaultKey = require('../middlewares/verifyVaultKey');

// User
router.post('/',        c.handleCreate);
router.get('/mine',     c.handleGetMine);
router.delete('/:id',   c.handleDelete);

// Admin
router.get('/all',          verifyRoles('Admin'), verifyVaultKey, c.handleGetAll);
router.get('/admin/:id',    verifyRoles('Admin'), verifyVaultKey, c.handleGetAdmin);
router.put('/:id/status',   verifyRoles('Admin'), verifyVaultKey, c.handleUpdateStatus);

module.exports = router;
