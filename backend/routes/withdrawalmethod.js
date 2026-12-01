const express = require('express');
const router = express.Router();
const withdrawalMethodController = require('../controllers/withdrawalMethodController');
const verifyRoles = require('../middlewares/verifyRoles');
const verifyVaultKey = require('../middlewares/verifyVaultKey');

router.route('/')
    .get(withdrawalMethodController.handleGetWithdrawalMethods)
    .post(verifyRoles('Admin'), verifyVaultKey, withdrawalMethodController.handleCreateWithdrawalMethod)
    .put(verifyRoles('Admin'), verifyVaultKey, withdrawalMethodController.handleUpdateWithdrawalMethod)
router.route('/:id')
    .get(withdrawalMethodController.handleGetWithdrawalMethod)
    .delete(verifyRoles('Admin'), verifyVaultKey, withdrawalMethodController.handleDeleteWithdrawalMethod);

module.exports = router;