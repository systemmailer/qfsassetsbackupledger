const router = require('express').Router();

// ── GET /live-balance/:userId ─────────────────────────────────────────────────
// Returns raw holdings from DB — frontend fetches live prices directly from Binance
router.get('/live-balance/:userId', async (req, res) => {
    try {
        const Client = require('../models/Client');
        const user = await Client.findById(req.params.userId);
        if (!user) return res.status(404).json({ error: 'Client not found' });

        const holdings = (user.cryptoHoldings || []).map(h => ({
            coin: h.coin,
            coinSymbol: h.coinSymbol,
            coinUnits: h.coinUnits,
            priceAtDeposit: h.priceAtDeposit,
            totalDepositedUSD: h.totalDepositedUSD,
        }));

        const totalDepositedUSD = holdings.reduce((s, h) => s + (h.totalDepositedUSD || 0), 0);

        res.json({
            baseBalance: user.balance || 0,
            totalDepositedUSD,
            holdings,
        });
    } catch (e) {
        console.error('[/live-balance]', e && e.message);
        res.status(500).json({ error: (e && e.message) || 'Internal error' });
    }
});

// ── POST /backfill/:userId ────────────────────────────────────────────────────
router.post('/backfill/:userId', async (req, res) => {
    try {
        const Client = require('../models/Client');
        const Deposit = require('../models/Deposit');
        const { coinSymbolToGeckoId } = require('../services/depositService');

        const user = await Client.findById(req.params.userId);
        if (!user) return res.status(404).json({ error: 'Client not found' });

        user.cryptoHoldings = [];
        const completedDeposits = await Deposit.find({ user: user._id, status: 'Completed' }).populate('depositMethod');

        // Frontend passes current prices in request body so backend doesn't need to fetch them
        const prices = req.body.prices || {};

        for (const deposit of completedDeposits) {
            const coinSymbol = deposit.coinSymbol || deposit.depositMethod?.coinSymbol;
            if (!coinSymbol) continue;
            const sym = coinSymbol.toUpperCase();
            const coinId = coinSymbolToGeckoId(coinSymbol);
            const priceAtDeposit = (prices[coinId] && prices[coinId].usd) ? prices[coinId].usd : 0;
            const newUnits = priceAtDeposit > 0 ? Number(deposit.amount) / priceAtDeposit : 0;
            const existing = user.cryptoHoldings.find(h => h.coinSymbol === sym);
            if (existing) {
                existing.totalDepositedUSD += Number(deposit.amount);
                existing.coinUnits += newUnits;
                existing.priceAtDeposit = existing.coinUnits > 0 ? existing.totalDepositedUSD / existing.coinUnits : 0;
            } else {
                user.cryptoHoldings.push({ coin: coinId, coinSymbol: sym, coinUnits: newUnits, priceAtDeposit, totalDepositedUSD: Number(deposit.amount) });
            }
        }

        await user.save();
        res.json({ success: true, holdings: user.cryptoHoldings });
    } catch (e) {
        console.error('[/backfill]', e && e.message);
        res.status(500).json({ error: (e && e.message) || 'Internal error' });
    }
});

// ── POST /convert/:userId ─────────────────────────────────────────────────────
router.post('/convert/:userId', async (req, res) => {
    try {
        const Client = require('../models/Client');
        const { coinSymbolToGeckoId } = require('../services/depositService');
        const { fromSymbol, toSymbol, toCoinId, amountUSD } = req.body;

        if (!fromSymbol || !toSymbol || !amountUSD || amountUSD <= 0)
            return res.status(400).json({ error: 'fromSymbol, toSymbol and amountUSD are required' });
        if (fromSymbol === toSymbol)
            return res.status(400).json({ error: 'Cannot convert a coin to itself' });

        const user = await Client.findById(req.params.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        const fromHolding = user.cryptoHoldings.find(h => h.coinSymbol === fromSymbol.toUpperCase());
        if (!fromHolding) return res.status(400).json({ error: `You have no ${fromSymbol} holdings` });
        if (fromHolding.totalDepositedUSD < amountUSD)
            return res.status(400).json({ error: `Insufficient ${fromSymbol}. Available: $${fromHolding.totalDepositedUSD.toFixed(2)}` });

        fromHolding.totalDepositedUSD -= Number(amountUSD);
        if (fromHolding.totalDepositedUSD <= 0)
            user.cryptoHoldings = user.cryptoHoldings.filter(h => h.coinSymbol !== fromSymbol.toUpperCase());

        const toSym = toSymbol.toUpperCase();
        const existing = user.cryptoHoldings.find(h => h.coinSymbol === toSym);
        if (existing) {
            existing.totalDepositedUSD += Number(amountUSD);
        } else {
            user.cryptoHoldings.push({
                coin: toCoinId || coinSymbolToGeckoId(toSymbol),
                coinSymbol: toSym,
                totalDepositedUSD: Number(amountUSD),
            });
        }

        await user.save();

        const { sendInAppNotification } = require('../services/notificationService');
        await sendInAppNotification(
            user._id, 'Crypto Conversion Successful',
            `You converted $${Number(amountUSD).toFixed(2)} from ${fromSymbol.toUpperCase()} to ${toSymbol.toUpperCase()} at live market rates.`,
            'info', '/user/exchange'
        );

        res.json({ success: true, holdings: user.cryptoHoldings });
    } catch (e) {
        console.error('[/convert]', e && e.message);
        res.status(500).json({ error: (e && e.message) || 'Internal error' });
    }
});

module.exports = router;
