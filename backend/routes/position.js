const express = require('express');
const router = express.Router();
const positionController = require('../controllers/positionController');

// POST /api/trades
router.route('/')
    .get(positionController.handleGetPositions)
    .post(positionController.handleOpenPosition)
router.get('/user/:id', positionController.handleGetUserPositionTrade);
router.put('/mark-loss/:id', positionController.handleMarkPositionAsLoss)
router.route('/:id')
    .get(positionController.handleGetPosition)

module.exports = router;
