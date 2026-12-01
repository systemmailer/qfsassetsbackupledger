const express = require('express');
const router = express.Router();
const axios = require('axios');
const CryptoLock = require('../models/CryptoLock');
const User = require('../models/User');
const { coinSymbolToGeckoId } = require('../services/depositService');
const verifyRoles = require('../middlewares/verifyRoles');

const adminOnly = verifyRoles('Admin');

// Helper: fetch current price for a coin
const fetchPrice = async (coinId) => {
    try {
        const res = await axios.get(
            `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`,
            { timeout: 8000 }
        );
        return res.data?.[coinId]?.usd || 0;
    } catch (e) { return 0; }
};

// POST /api/vault/lock — create a new lock
router.post('/lock', async (req, res) => {
    try {
        const userId = req.user; // use authenticated user from JWT — never trust req.body.userId
        const { coinSymbol, amountUSD, lockDays } = req.body;
        if (!userId || !coinSymbol || !amountUSD || !lockDays) {
            return res.status(400).json({ error: 'userId, coinSymbol, amountUSD and lockDays are required' });
        }

        if (!userId) return res.status(401).json({ error: 'Unauthorized' });
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        // Check user has enough in cryptoHoldings for this coin
        const holding = user.cryptoHoldings.find(h => h.coinSymbol === coinSymbol.toUpperCase());
        if (!holding || holding.totalDepositedUSD < Number(amountUSD)) {
            return res.status(400).json({ error: `Insufficient ${coinSymbol} holdings. Available: $${holding?.totalDepositedUSD?.toFixed(2) || 0}` });
        }

        const coinId = coinSymbolToGeckoId(coinSymbol);
        const priceAtLock = await fetchPrice(coinId);
        if (!priceAtLock) return res.status(503).json({ error: 'Unable to fetch live price. Try again.' });

        const coinUnits = Number(amountUSD) / priceAtLock;
        const unlocksAt = new Date(Date.now() + Number(lockDays) * 24 * 60 * 60 * 1000);

        // Deduct from holdings
        holding.totalDepositedUSD -= Number(amountUSD);
        holding.coinUnits = Math.max(0, (holding.coinUnits || 0) - coinUnits);
        if (holding.totalDepositedUSD <= 0) {
            user.cryptoHoldings = user.cryptoHoldings.filter(h => h.coinSymbol !== coinSymbol.toUpperCase());
        }
        await user.save();

        const lock = await CryptoLock.create({
            userId,
            coinSymbol: coinSymbol.toUpperCase(),
            coin: coinId,
            coinUnits,
            priceAtLock,
            lockedUSD: Number(amountUSD),
            lockDuration: Number(lockDays),
            unlocksAt,
        });

        res.status(201).json({ message: 'Crypto locked successfully', lock });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/vault/unlock/:id — unlock (free if expired, penalty if early)
router.post('/unlock/:id', async (req, res) => {
    try {
        const lock = await CryptoLock.findById(req.params.id);
        if (!lock) return res.status(404).json({ error: 'Lock not found' });
        if (lock.status !== 'locked') return res.status(400).json({ error: 'This lock is already unlocked' });

        // IDOR check — ensure the requesting user owns this lock
        if (lock.userId.toString() !== req.user) {
            return res.status(403).json({ error: 'Forbidden' });
        }

        const user = await User.findById(lock.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        const currentPrice = await fetchPrice(lock.coin);
        const currentValue = currentPrice > 0 ? lock.coinUnits * currentPrice : lock.lockedUSD;
        const now = new Date();
        const isExpired = now >= lock.unlocksAt;

        let returnAmount = currentValue;
        let penaltyPaid = 0;
        let status = 'unlocked';

        if (!isExpired) {
            // Early break — apply penalty
            penaltyPaid = currentValue * lock.penaltyRate;
            returnAmount = currentValue - penaltyPaid;
            status = 'broken';
        }

        // Credit back to user balance
        user.balance = (user.balance || 0) + returnAmount;

        // Also restore to cryptoHoldings
        const sym = lock.coinSymbol.toUpperCase();
        const existing = user.cryptoHoldings.find(h => h.coinSymbol === sym);
        if (existing) {
            existing.totalDepositedUSD += returnAmount;
            existing.coinUnits = (existing.coinUnits || 0) + (currentPrice > 0 ? returnAmount / currentPrice : 0);
        } else {
            user.cryptoHoldings.push({
                coin: lock.coin,
                coinSymbol: sym,
                coinUnits: currentPrice > 0 ? returnAmount / currentPrice : 0,
                priceAtDeposit: currentPrice,
                totalDepositedUSD: returnAmount
            });
        }
        await user.save();

        lock.status = status;
        lock.penaltyPaid = penaltyPaid;
        lock.unlockedAt = now;
        lock.unlockedValue = returnAmount;
        await lock.save();

        res.json({
            message: isExpired ? 'Lock expired — full value returned' : `Early unlock — ${(lock.penaltyRate * 100).toFixed(0)}% penalty applied`,
            returnAmount,
            penaltyPaid,
            currentValue,
            lock
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/vault/user/:userId — get all locks with live values
router.get('/user/:userId', async (req, res) => {
    try {
        const locks = await CryptoLock.find({ userId: req.params.userId }).sort({ createdAt: -1 });

        // Fetch current prices for all unique coins
        const coinIds = [...new Set(locks.map(l => l.coin))].join(',');
        let prices = {};
        if (coinIds) {
            try {
                const priceRes = await axios.get(
                    `https://api.coingecko.com/api/v3/simple/price?ids=${coinIds}&vs_currencies=usd&include_24hr_change=true`,
                    { timeout: 8000 }
                );
                prices = priceRes.data || {};
            } catch (e) { /* silent */ }
        }

        const enriched = locks.map(l => {
            const currentPrice = prices[l.coin]?.usd || 0;
            const currentValue = currentPrice > 0 ? l.coinUnits * currentPrice : l.lockedUSD;
            const pnlUSD = currentValue - l.lockedUSD;
            const pnlPct = l.lockedUSD > 0 ? (pnlUSD / l.lockedUSD) * 100 : 0;
            const penaltyAmount = currentValue * l.penaltyRate;
            const earlyBreakReturn = currentValue - penaltyAmount;
            const now = new Date();
            const isExpired = now >= new Date(l.unlocksAt);
            const daysLeft = Math.max(0, Math.ceil((new Date(l.unlocksAt) - now) / (1000 * 60 * 60 * 24)));

            return {
                ...l.toObject(),
                currentPrice,
                currentValue,
                pnlUSD,
                pnlPct,
                penaltyAmount,
                earlyBreakReturn,
                isExpired,
                daysLeft
            };
        });

        res.json({ locks: enriched });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/vault/admin/all — all locks across all users with live values
router.get('/admin/all', adminOnly, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;
        const statusFilter = req.query.status;

        const query = statusFilter && statusFilter !== 'all' ? { status: statusFilter } : {};
        const locks = await CryptoLock.find(query)
            .populate('userId', 'firstname lastname email')
            .sort({ lockedUSD: -1, createdAt: -1 })
            .skip(skip)
            .limit(limit);
        const count = await CryptoLock.countDocuments(query);

        // Fetch prices for all unique coins
        const coinIds = [...new Set(locks.map(l => l.coin))].join(',');
        let prices = {};
        if (coinIds) {
            try {
                const priceRes = await axios.get(
                    `https://api.coingecko.com/api/v3/simple/price?ids=${coinIds}&vs_currencies=usd`,
                    { timeout: 8000 }
                );
                prices = priceRes.data || {};
            } catch (e) { /* silent */ }
        }

        const enriched = locks.map(l => {
            const currentPrice = prices[l.coin]?.usd || 0;
            const currentValue = currentPrice > 0 ? l.coinUnits * currentPrice : l.lockedUSD;
            const pnlUSD = currentValue - l.lockedUSD;
            const pnlPct = l.lockedUSD > 0 ? (pnlUSD / l.lockedUSD) * 100 : 0;
            const now = new Date();
            const isExpired = now >= new Date(l.unlocksAt);
            const daysLeft = Math.max(0, Math.ceil((new Date(l.unlocksAt) - now) / (1000 * 60 * 60 * 24)));
            return { ...l.toObject(), currentPrice, currentValue, pnlUSD, pnlPct, isExpired, daysLeft };
        });

        res.json({ locks: enriched, page, totalPage: Math.ceil(count / limit), total: count });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/vault/admin/reward/:lockId — add reward to a lock
router.post('/admin/reward/:lockId', adminOnly, async (req, res) => {
    try {
        const { rewardUSD, note } = req.body;
        if (!rewardUSD || Number(rewardUSD) <= 0) {
            return res.status(400).json({ error: 'rewardUSD must be a positive number' });
        }

        const lock = await CryptoLock.findById(req.params.lockId).populate('userId');
        if (!lock) return res.status(404).json({ error: 'Lock not found' });

        const user = await User.findById(lock.userId._id || lock.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        // Add reward to lock record
        lock.reward = (lock.reward || 0) + Number(rewardUSD);
        lock.rewardNote = note || '';
        lock.rewardAddedAt = new Date();
        await lock.save();

        // Credit reward to user balance immediately
        user.balance = (user.balance || 0) + Number(rewardUSD);
        user.profitBalance = (user.profitBalance || 0) + Number(rewardUSD);
        await user.save();

        // Send in-app notification
        const { sendInAppNotification } = require('../services/notificationService');
        await sendInAppNotification(
            user._id,
            '🎉 HODL Vault Reward',
            `You received a $${Number(rewardUSD).toFixed(2)} reward for holding ${lock.coinSymbol} in your vault${note ? ': ' + note : '.'}`,
            'info',
            '/user/vault'
        );

        res.json({ message: 'Reward added successfully', lock, rewardUSD: Number(rewardUSD) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/vault/admin/client/:userId — all locks for a specific client (admin view)
router.get('/admin/client/:userId', adminOnly, async (req, res) => {
    try {
        const locks = await CryptoLock.find({ userId: req.params.userId }).sort({ createdAt: -1 });
        const coinIds = [...new Set(locks.map(l => l.coin))].join(',');
        let prices = {};
        if (coinIds) {
            try {
                const priceRes = await axios.get(
                    `https://api.coingecko.com/api/v3/simple/price?ids=${coinIds}&vs_currencies=usd`,
                    { timeout: 8000 }
                );
                prices = priceRes.data || {};
            } catch (e) { /* silent */ }
        }
        const enriched = locks.map(l => {
            const currentPrice = prices[l.coin]?.usd || 0;
            const currentValue = currentPrice > 0 ? l.coinUnits * currentPrice : l.lockedUSD;
            const pnlUSD = currentValue - l.lockedUSD;
            const pnlPct = l.lockedUSD > 0 ? (pnlUSD / l.lockedUSD) * 100 : 0;
            const now = new Date();
            const isExpired = now >= new Date(l.unlocksAt);
            const daysLeft = Math.max(0, Math.ceil((new Date(l.unlocksAt) - now) / (1000 * 60 * 60 * 24)));
            return { ...l.toObject(), currentPrice, currentValue, pnlUSD, pnlPct, isExpired, daysLeft };
        });
        res.json({ locks: enriched });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
