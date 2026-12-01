const express = require('express');
const router = express.Router();
const { handleOpenGoldTrade, handleAdminCloseGoldTrade, handleGetUserGoldTrades, handleGetAllGoldTrades, handleGetAssetPrice } = require('../controllers/goldTradeController');

router.get('/price', handleGetAssetPrice);
router.get('/', handleGetAllGoldTrades);
router.post('/', handleOpenGoldTrade);
router.get('/user/:userId', handleGetUserGoldTrades);
router.put('/admin-close/:id', handleAdminCloseGoldTrade);

module.exports = router;
