const express = require('express');
const router = express.Router();
const signalController = require('../controllers/signalController');

// User routes
router.route('/active')
    .get(signalController.handleGetActiveSignals);

router.route('/join/:id')
    .post(signalController.handleJoinSignal);

router.route('/trades')
    .get(signalController.handleGetUserSignalTrades);

// Admin routes
router.route('/create')
    .post(signalController.handleCreateSignal);

router.route('/close/:id')
    .put(signalController.handleCloseSignal);

module.exports = router;