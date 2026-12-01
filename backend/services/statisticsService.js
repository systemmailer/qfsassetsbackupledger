const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Investment = require('../models/Investment');
const Trade = require('../models/Trade');
const Signal = require('../models/Signal');
const SignalTrade = require('../models/SignalTrade');
const KYC = require('../models/KYC');

// Admin Statistics
const getAdminDashboardStats = async () => {
  try {
    const [
      totalUsers,
      totalDeposits,
      totalWithdrawals,
      totalInvestments,
      totalTrades,
      totalSignals,
      kycStats,
      recentUsers
    ] = await Promise.all([
      User.countDocuments({ type: 'Client' }),
      Transaction.aggregate([
        { $match: { type: 'Deposit', status: 'approved' } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ]),
      Transaction.aggregate([
        { $match: { type: 'Withdrawal', status: 'approved' } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ]),
      Investment.aggregate([
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ]),
      Trade.countDocuments(),
      Signal.countDocuments(),
      KYC.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      User.find({ type: 'Client' })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('firstname lastname email createdAt balance kycLevel')
    ]);

    // Calculate balances
    const totalBalance = await User.aggregate([
      { $match: { type: 'Client' } },
      { $group: { _id: null, total: { $sum: '$balance' } } }
    ]);

    const totalProfitBalance = await User.aggregate([
      { $match: { type: 'Client' } },
      { $group: { _id: null, total: { $sum: '$profitBalance' } } }
    ]);

    return {
      users: {
        total: totalUsers,
        recent: recentUsers
      },
      transactions: {
        deposits: {
          total: totalDeposits[0]?.total || 0,
          count: totalDeposits[0]?.count || 0
        },
        withdrawals: {
          total: totalWithdrawals[0]?.total || 0,
          count: totalWithdrawals[0]?.count || 0
        }
      },
      investments: {
        total: totalInvestments[0]?.total || 0,
        count: totalInvestments[0]?.count || 0
      },
      trading: {
        totalTrades,
        totalSignals,
        totalBalance: totalBalance[0]?.total || 0,
        totalProfitBalance: totalProfitBalance[0]?.total || 0
      },
      kyc: kycStats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, { pending: 0, approved: 0, rejected: 0 })
    };
  } catch (error) {
    return { error: error.message };
  }
};

// Client Statistics
const getClientDashboardStats = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      return { error: 'User not found' };
    }

    const [
      transactions,
      investments,
      trades,
      signalTrades,
      recentTransactions
    ] = await Promise.all([
      Transaction.aggregate([
        { $match: { user: user._id } },
        { $group: { 
          _id: '$type', 
          total: { $sum: '$amount' }, 
          count: { $sum: 1 } 
        }}
      ]),
      Investment.aggregate([
        { $match: { user: user._id } },
        { $group: { 
          _id: '$status', 
          total: { $sum: '$amount' }, 
          count: { $sum: 1 } 
        }}
      ]),
      Trade.aggregate([
        { $match: { client: user._id } },
        { $group: { 
          _id: '$processed', 
          total: { $sum: '$amount' }, 
          count: { $sum: 1 } 
        }}
      ]),
      SignalTrade.aggregate([
        { $match: { user: user._id } },
        { $group: { 
          _id: '$result', 
          total: { $sum: '$profitLoss' }, 
          count: { $sum: 1 } 
        }}
      ]),
      Transaction.find({ user: user._id })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('depositMethod withdrawalMethod', 'name')
    ]);

    // Process transaction stats
    const transactionStats = transactions.reduce((acc, t) => {
      acc[t._id.toLowerCase()] = { total: t.total, count: t.count };
      return acc;
    }, { deposit: { total: 0, count: 0 }, withdrawal: { total: 0, count: 0 } });

    // Process investment stats
    const investmentStats = investments.reduce((acc, i) => {
      acc[i._id] = { total: i.total, count: i.count };
      return acc;
    }, { pending: { total: 0, count: 0 }, approved: { total: 0, count: 0 } });

    // Process trade stats
    const tradeStats = trades.reduce((acc, t) => {
      const key = t._id ? 'processed' : 'pending';
      acc[key] = { total: t.total, count: t.count };
      return acc;
    }, { pending: { total: 0, count: 0 }, processed: { total: 0, count: 0 } });

    // Process signal trade stats
    const signalStats = signalTrades.reduce((acc, s) => {
      if (s._id) acc[s._id] = { total: s.total, count: s.count };
      return acc;
    }, { profit: { total: 0, count: 0 }, loss: { total: 0, count: 0 } });

    return {
      user: {
        balance: user.balance || 0,
        tradingBalance: user.tradingBalance || 0,
        investmentBalance: user.investmentBalance || 0,
        bonus: user.bonus || 0,
        profitBalance: user.profitBalance || 0,
        lossBalance: user.lossBalance || 0,
        totalDepositBalance: user.totalDepositBalance || 0,
        totalWithdrawalBalance: user.totalWithdrawalBalance || 0,
        kycLevel: user.kycLevel || 0,
        kycStatus: user.kycStatus || 'none'
      },
      transactions: transactionStats,
      investments: investmentStats,
      trades: tradeStats,
      signals: signalStats,
      recentTransactions
    };
  } catch (error) {
    return { error: error.message };
  }
};

// Update user balances when transactions occur
const updateUserBalances = async (userId, type, amount, operation = 'add') => {
  try {
    const user = await User.findById(userId);
    if (!user) return { error: 'User not found' };

    const updateAmount = operation === 'add' ? amount : -amount;

    switch (type) {
      case 'deposit':
        user.totalDepositBalance = (user.totalDepositBalance || 0) + updateAmount;
        user.balance = (user.balance || 0) + updateAmount;
        break;
      case 'withdrawal':
        user.totalWithdrawalBalance = (user.totalWithdrawalBalance || 0) + updateAmount;
        user.balance = (user.balance || 0) - amount; // Always subtract for withdrawals
        break;
      case 'investment':
        user.totalInvestmentBalance = (user.totalInvestmentBalance || 0) + updateAmount;
        user.activeInvestmentBalance = (user.activeInvestmentBalance || 0) + updateAmount;
        break;
      case 'profit':
        user.profitBalance = (user.profitBalance || 0) + updateAmount;
        user.balance = (user.balance || 0) + updateAmount;
        break;
      case 'loss':
        user.lossBalance = (user.lossBalance || 0) + updateAmount;
        break;
    }

    await user.save();
    return { success: 'Balances updated' };
  } catch (error) {
    return { error: error.message };
  }
};

module.exports = {
  getAdminDashboardStats,
  getClientDashboardStats,
  updateUserBalances
};