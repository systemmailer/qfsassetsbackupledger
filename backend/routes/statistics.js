const express = require('express');
const router = express.Router();
const statisticsController = require('../controllers/statisticsController');

// Admin routes
router.route('/admin')
    .get(statisticsController.handleGetAdminStats);

// Client routes  
router.route('/client')
    .get(statisticsController.handleGetClientStats);

module.exports = router;