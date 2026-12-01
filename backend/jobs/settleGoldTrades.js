const cron = require('node-cron');
const { autoCloseGoldTrades } = require('../services/goldTradeService');

cron.schedule('* * * * *', async () => {
    try {
        await autoCloseGoldTrades();
    } catch (err) {
        console.error('Gold trade auto-close error:', err.message);
    }
});
