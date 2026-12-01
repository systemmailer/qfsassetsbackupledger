const { openGoldTrade, adminCloseGoldTrade, getUserGoldTrades, getAllGoldTrades, getAssetPrice } = require('../services/goldTradeService');

const handleOpenGoldTrade = async (req, res) => {
    const { userId, direction, lotSize, asset } = req.body;
    if (!userId || !direction || !lotSize) return res.status(400).json({ error: 'userId, direction and lotSize are required' });
    const result = await openGoldTrade(userId, direction, Number(lotSize), asset || 'XAUUSD');
    if (result.error) return res.status(400).json({ error: result.error });
    res.status(201).json({ message: 'Trade opened', trade: result });
};

const handleAdminCloseGoldTrade = async (req, res) => {
    const { id } = req.params;
    const { isProfit, overrideAmount } = req.body;
    if (overrideAmount === undefined || isProfit === undefined) return res.status(400).json({ error: 'isProfit and overrideAmount are required' });
    const result = await adminCloseGoldTrade(id, isProfit, overrideAmount);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json({ message: 'Trade closed by admin', trade: result });
};

const handleGetUserGoldTrades = async (req, res) => {
    const result = await getUserGoldTrades(req.params.userId);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json({ trades: result });
};

const handleGetAllGoldTrades = async (req, res) => {
    const result = await getAllGoldTrades(req.query.page, req.query.limit);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
};

const handleGetAssetPrice = async (req, res) => {
    const asset = req.query.asset || 'XAUUSD';
    const price = await getAssetPrice(asset);
    if (!price) return res.status(503).json({ error: `Price unavailable for ${asset}` });
    res.json({ price, asset });
};

module.exports = { handleOpenGoldTrade, handleAdminCloseGoldTrade, handleGetUserGoldTrades, handleGetAllGoldTrades, handleGetAssetPrice };
