const express = require('express');
const router = express.Router();
const userManagementController = require('../controllers/userManagementController');

// Admin routes for user management
router.route('/toggle-withdrawal/:id')
    .put(userManagementController.handleToggleWithdrawal);

router.route('/details/:id')
    .get(userManagementController.handleGetUserDetails);

module.exports = router;