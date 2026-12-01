const express = require('express');
const router = express.Router();
const depositMethodController = require('../controllers/depositMethodController');
const verifyRoles = require('../middlewares/verifyRoles');
const verifyVaultKey = require('../middlewares/verifyVaultKey');

router.route('/')
    .get(depositMethodController.handleGetDepositMethods)
    .post(verifyRoles('Admin'), verifyVaultKey, depositMethodController.handleCreateDepositMethod)
    .put(verifyRoles('Admin'), verifyVaultKey, depositMethodController.handleUpdateDepositMethod)
router.route('/all').get(depositMethodController.handleGetAllDepositMethods);
router.route('/:id')
    .get(depositMethodController.handleGetDepositMethod)
    .delete(verifyRoles('Admin'), verifyVaultKey, depositMethodController.handleDeleteDepositMethod);

module.exports = router;