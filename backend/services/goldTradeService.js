const GoldTrade = require('../models/GoldTrade');
const User = require('../models/User');
const axios = require('axios');

// Fetch live asset price via CoinGecko (crypto) or exchangerate (forex)
// For XAUUSD we use a reliable free source
const ASSET_PRICE_MAP = {
    'XAUUSD': () => fetchMetalSpotPrice('XAU'),
    'XAGUSD': () => fetchMetalSpotPrice('XAG'),
    'BTC/USD': () => fetchCryptoPrice('bitcoin'),
    'ETH/USD': () => fetchCryptoPrice('ethereum'),
    'BNB/USD': () => fetchCryptoPrice('binancecoin'),
    'SOL/USD': () => fetchCryptoPrice('solana'),
    'XRP/USD': () => fetchCryptoPrice('ripple'),
    'ADA/USD': () => fetchCryptoPrice('cardano'),
    'DOGE/USD': () => fetchCryptoPrice('dogecoin'),
    'LTC/USD': () => fetchCryptoPrice('litecoin'),
    'MATIC/USD': () => fetchCryptoPrice('matic-network'),
    'DOT/USD': () => fetchCryptoPrice('polkadot'),
    'AVAX/USD': () => fetchCryptoPrice('avalanche-2'),
    'LINK/USD': () => fetchCryptoPrice('chainlink'),
    'EUR/USD': () => fetchForexPrice('EUR', 'USD'),
    'GBP/USD': () => fetchForexPrice('GBP', 'USD'),
    'USD/JPY': () => fetchForexPrice('USD', 'JPY'),
    'USD/CHF': () => fetchForexPrice('USD', 'CHF'),
    'AUD/USD': () => fetchForexPrice('AUD', 'USD'),
    'USD/CAD': () => fetchForexPrice('USD', 'CAD'),
};

const fetchCryptoPrice = async (coinId) => {
    const res = await axios.get(`https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`, { timeout: 8000 });
    return res.data?.[coinId]?.usd || null;
};

// Metals: use gold-api.com — free, no key, real-time spot prices
const fetchMetalSpotPrice = async (metal) => {
    try {
        const res = await axios.get(`https://api.gold-api.com/price/${metal}`, { timeout: 8000 });
        return res.data?.price || null;
    } catch (e) {
        return metal === 'XAU' ? 4600 : 70; // reasonable fallbacks
    }
};

// Forex: use frankfurter.app — returns rate of base vs quote
const fetchForexPrice = async (base, quote) => {
    try {
        const res = await axios.get(`https://api.frankfurter.app/latest?from=${base}&to=${quote}`, { timeout: 8000 });
        return res.data?.rates?.[quote] || null;
    } catch (e) { return null; }
};

const getAssetPrice = async (asset = 'XAUUSD') => {
    try {
        const fetcher = ASSET_PRICE_MAP[asset];
        if (fetcher) return await fetcher();
        // For forex pairs not in map, return null
        return null;
    } catch (e) {
        return null;
    }
};

const getGoldPrice = () => getAssetPrice('XAUUSD');

// Default auto-close duration in minutes
const AUTO_CLOSE_MINUTES = 60;

// P&L: percentage of margin based on price movement, direction-aware
const simulatePL = (lotSize, direction, entryPrice, exitPrice) => {
    const priceChangePct = (exitPrice - entryPrice) / entryPrice;
    const pl = lotSize * priceChangePct;
    return direction === 'buy' ? pl : -pl;
};

const openGoldTrade = async (userId, direction, lotSize, asset = 'XAUUSD') => {
    try {
        // Weekend market check — Forex & Metals closed Sat/Sun UTC
        // Crypto trades 24/7, so only restrict non-crypto assets
        const CRYPTO_ASSETS = ['BTC/USD','ETH/USD','BNB/USD','SOL/USD','XRP/USD','ADA/USD','DOGE/USD','LTC/USD','MATIC/USD','DOT/USD','AVAX/USD','LINK/USD'];
        if (!CRYPTO_ASSETS.includes(asset)) {
            const day = new Date().getUTCDay(); // 0=Sun, 6=Sat
            if (day === 0 || day === 6) return { error: 'Markets are closed on weekends. Forex and metals trading resumes Monday 00:00 UTC.' };
        }

        const user = await User.findById(userId);
        if (!user) return { error: 'User not found' };
        if (!user.isVerified) return { error: 'Account verification required to trade.' };
        if ((user.tradingBalance || 0) < lotSize) return { error: `Insufficient trading balance. Available: $${(user.tradingBalance || 0).toFixed(2)}` };

        const entryPrice = await getAssetPrice(asset);
        if (!entryPrice) return { error: `Unable to fetch live price for ${asset}. Please try again.` };

        user.tradingBalance -= lotSize;
        await user.save();

        const autoCloseAt = new Date(Date.now() + AUTO_CLOSE_MINUTES * 60 * 1000);

        const trade = await GoldTrade.create({
            userId,
            direction,
            lotSize,
            entryPrice,
            autoCloseAt,
            asset,
        });

        return trade;
    } catch (err) {
        return { error: err.message };
    }
};

// Auto-close expired trades using live price
const autoCloseGoldTrades = async () => {
    const now = new Date();
    const expiredTrades = await GoldTrade.find({ status: 'open', adminOverride: false, autoCloseAt: { $lte: now } });

    for (const trade of expiredTrades) {
        try {
            const exitPrice = await getAssetPrice(trade.asset || 'XAUUSD');
            if (!exitPrice) continue;

            const pl = simulatePL(trade.lotSize, trade.direction, trade.entryPrice, exitPrice);
            const isProfit = pl >= 0;

            trade.exitPrice = exitPrice;
            trade.profit = isProfit ? Math.abs(pl) : 0;
            trade.loss = !isProfit ? Math.abs(pl) : 0;
            trade.status = 'closed';
            trade.closedBy = 'auto';
            await trade.save();

            const user = await User.findById(trade.userId);
            if (!user) continue;

            // Return margin + profit/loss to tradingBalance
            user.tradingBalance = (user.tradingBalance || 0) + trade.lotSize + (isProfit ? trade.profit : -trade.loss);
            if (isProfit) user.profitBalance = (user.profitBalance || 0) + trade.profit;
            await user.save();
        } catch (e) {
            continue;
        }
    }
};

// Admin manually closes a trade with custom outcome
const adminCloseGoldTrade = async (tradeId, isProfit, overrideAmount) => {
    try {
        const trade = await GoldTrade.findById(tradeId);
        if (!trade) return { error: 'Trade not found' };
        if (trade.status === 'closed') return { error: 'Trade already closed' };

        const exitPrice = await getAssetPrice(trade.asset || 'XAUUSD');
        trade.exitPrice = exitPrice || trade.entryPrice;
        trade.profit = isProfit ? Number(overrideAmount) : 0;
        trade.loss = !isProfit ? Number(overrideAmount) : 0;
        trade.status = 'closed';
        trade.closedBy = 'admin';
        trade.adminOverride = true;
        await trade.save();

        const user = await User.findById(trade.userId);
        if (user) {
            user.tradingBalance = (user.tradingBalance || 0) + trade.lotSize + (isProfit ? trade.profit : -trade.loss);
            if (isProfit) user.profitBalance = (user.profitBalance || 0) + trade.profit;
            await user.save();
        }

        return trade;
    } catch (err) {
        return { error: err.message };
    }
};

const getUserGoldTrades = async (userId) => {
    try {
        return await GoldTrade.find({ userId }).sort({ createdAt: -1 });
    } catch (err) {
        return { error: err.message };
    }
};

const getAllGoldTrades = async (page = 1, limit = 20) => {
    try {
        const skip = (page - 1) * limit;
        const trades = await GoldTrade.find().populate('userId', 'firstname lastname email').sort({ createdAt: -1 }).skip(skip).limit(limit);
        const count = await GoldTrade.countDocuments();
        return { trades, page, totalPage: Math.ceil(count / limit) };
    } catch (err) {
        return { error: err.message };
    }
};

module.exports = { openGoldTrade, autoCloseGoldTrades, adminCloseGoldTrade, getUserGoldTrades, getAllGoldTrades, getGoldPrice, getAssetPrice };
