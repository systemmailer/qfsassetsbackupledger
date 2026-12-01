
const Deposit = require('../models/Deposit');
const User = require('../models/User');
const mongoose = require('mongoose');
const emailService = require('./emailService');

// Maps common coin symbols to CoinGecko IDs
const coinSymbolToGeckoId = (symbol) => {
    const map = {
        'BTC': 'bitcoin', 'ETH': 'ethereum', 'USDT': 'tether',
        'BNB': 'binancecoin', 'SOL': 'solana', 'XRP': 'ripple',
        'ADA': 'cardano', 'DOGE': 'dogecoin', 'MATIC': 'matic-network',
        'LTC': 'litecoin', 'TRX': 'tron', 'USDC': 'usd-coin'
    };
    return map[symbol?.toUpperCase()] || symbol?.toLowerCase();
};

const getDeposits = async (data) => {
    let page = data.page || 1;
    let limit = data.limit || 10;
    let skip = (page - 1) * limit;
    try {
        const deposits = await Deposit.find().populate('depositMethod').populate('user').sort({createdAt: -1}).skip(skip).limit(limit);
        const count = await Deposit.countDocuments();
        if(!deposits) return {error: 'deposits not found'}
        return {deposits, page, totalPage: Math.ceil(count / limit)}
    } catch (error) {
        return {error: error.message}
    }
}

const createDeposit = async (data) => {
    const userId = new mongoose.Types.ObjectId(data.user);
    const depositMethodId = new mongoose.Types.ObjectId(data.depositMethod);

    try {
        const client = await User.findById(userId);
        if (!client) return { error: 'User not found' };

        // KYC restriction: require at least level 1 for deposits above $10,000
        if (Number(data.amount) > 10000 && client.kycLevel < 1) {
            return { error: 'KYC verification required for deposits above $10,000. Please complete identity verification.' };
        }

        // Block duplicate pending deposits within 30 minutes
        const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000);
        const recentPending = await Deposit.findOne({
            user: userId,
            status: 'Pending',
            createdAt: { $gte: thirtyMinsAgo }
        });
        if (recentPending) {
            return { error: 'You already have a pending deposit. Please wait for it to be processed before submitting another.' };
        }

        const newDeposit = await Deposit.create({
            user: userId,
            amount: data.amount,
            depositMethod: depositMethodId,
        });

        client.transactions.push(newDeposit._id);
        await client.save();
        return { newDeposit, updatedClient: client };

    } catch (error) {
        return {error: error.message}
    }
}

const getDeposit = async (id) => {
    try{
        const deposit = await Deposit.findById(id);
        if(!deposit) return {error: 'deposit not found'}
        return deposit
    } catch (error) {
        return {error: error.message}
    }
}

const depositStatus = async (id, status) => {
    try {
        // console.log("Starting depositStatus function");

        const deposit = await Deposit.findById(id).populate('depositMethod').exec();
        if (!deposit) {
            return { error: 'Deposit not found' };
        }

        // console.log("Deposit found: ", deposit);

        // Guard: prevent double-crediting if already completed
        if (status === 'Completed' && deposit.status === 'Completed') {
            return deposit;
        }

        deposit.status = status;
        const result = await deposit.save();

        if (status === 'Completed') {
            const user = deposit.user;
            const client = await User.findById(user);

            if (!client) {
                return { error: "Client not found" };
            }

            // Update balances using new tracking system
            const { updateUserBalances } = require('./statisticsService');
            await updateUserBalances(client._id, 'deposit', deposit.amount);

        // Update cryptoHoldings when deposit is approved
        const coinSymbol = deposit.coinSymbol || deposit.depositMethod?.coinSymbol;
        if (coinSymbol) {
            const coinId = coinSymbolToGeckoId(coinSymbol);
            // Fetch live price at time of approval
            let priceAtDeposit = 0;
            try {
                const axios = require('axios');
                const priceRes = await axios.get(
                    `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`,
                    { timeout: 8000 }
                );
                priceAtDeposit = priceRes.data?.[coinId]?.usd || 0;
            } catch (e) { /* use 0 if unavailable */ }

            const sym = coinSymbol.toUpperCase();
            const newUnits = priceAtDeposit > 0 ? Number(deposit.amount) / priceAtDeposit : 0;
            const existing = client.cryptoHoldings.find(h => h.coinSymbol === sym);
            if (existing) {
                existing.totalDepositedUSD += Number(deposit.amount);
                existing.coinUnits += newUnits;
                // Weighted average price at deposit
                if (existing.coinUnits > 0) {
                    existing.priceAtDeposit = existing.totalDepositedUSD / existing.coinUnits;
                }
            } else {
                client.cryptoHoldings.push({
                    coin: coinId,
                    coinSymbol: sym,
                    coinUnits: newUnits,
                    priceAtDeposit,
                    totalDepositedUSD: Number(deposit.amount)
                });
            }
            await client.save();
        }
            
            // Send notification
            const { sendNotification } = require('./notificationService');
            await sendNotification(client._id, 'depositApproved', {
                amount: deposit.amount,
                newBalance: client.balance + deposit.amount
            });
        }
        // console.log("Deposit status updated: ", result);
        return result;
    } catch (error) {
        // console.error("Error: ", error.message);
        return { error: error.message };
    }
};

const getDepositsByUser = async (data) => {
    let page = data.page || 1;
    let limit = data.limit || 10;
    let skip = (page - 1) * limit;
    const userId = data.userId;

    if (!userId) {
      return { error: "User ID is required" };
    }
    try {
      const deposits = await Deposit.find({ user: userId })
        .sort({ createdAt: -1 })
        .populate("user")
        .populate("depositMethod")
        .skip(skip)
        .limit(limit)
        .exec();
      const totalCount = await Deposit.countDocuments();
      return { deposits, page, totalPage: Math.ceil(totalCount / limit) };
    } catch (error) {
      return { error: error.message };
    }
  };
module.exports = {
    getDeposits,
    createDeposit,
    getDeposit,
    depositStatus,
    getDepositsByUser,
    coinSymbolToGeckoId
}