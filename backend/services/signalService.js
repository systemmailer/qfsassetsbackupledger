const Signal = require('../models/Signal');
const SignalTrade = require('../models/SignalTrade');
const User = require('../models/User');
const cron = require('node-cron');

const createSignal = async (signalData, adminId) => {
  try {
    const signal = new Signal({
      ...signalData,
      createdBy: adminId
    });
    
    await signal.save();
    
    // Schedule signal activation
    scheduleSignalActivation(signal._id, signal.openTime);
    scheduleSignalClosure(signal._id, signal.closeTime);
    
    // Send notifications to all users with KYC Level 2+
    const { sendBulkNotification } = require('./notificationService');
    await sendBulkNotification(
      `New Trading Signal: ${signal.title}`,
      `A new trading signal for ${signal.pair} is now available. Opens at ${new Date(signal.openTime).toLocaleString()}`,
      'info',
      { kycLevel: { $gte: 2 } }
    );
    
    return { success: 'Signal created successfully', signal };
  } catch (error) {
    return { error: error.message };
  }
};

const joinSignal = async (signalId, userId, amount) => {
  try {
    const signal = await Signal.findById(signalId);
    if (!signal) {
      return { error: 'Signal not found' };
    }
    
    if (signal.status !== 'active') {
      return { error: 'Signal is not active for trading' };
    }
    
    // Check if user already has an active signal trade
    const existingTrade = await SignalTrade.findOne({
      user: userId,
      status: 'active'
    });
    
    if (existingTrade) {
      return { error: 'You can only trade one signal at a time' };
    }
    
    // Check user balance
    const user = await User.findById(userId);
    if (user.balance < amount) {
      return { error: 'Insufficient balance' };
    }
    
    // Deduct amount from user balance
    user.balance -= amount;
    await user.save();
    
    // Create signal trade
    const signalTrade = new SignalTrade({
      signal: signalId,
      user: userId,
      amount
    });
    
    await signalTrade.save();
    
    // Update signal participants
    signal.participants.push({
      user: userId,
      amount
    });
    signal.totalParticipants += 1;
    signal.totalVolume += amount;
    
    await signal.save();
    
    // Send in-app notification
    const { sendNotification } = require('./notificationService');
    await sendNotification(userId, 'signalJoined', {
      title: signal.title,
      pair: signal.pair,
      amount: amount,
      message: `Successfully joined signal: ${signal.title}`
    });
    
    return { success: 'Successfully joined signal' };
  } catch (error) {
    return { error: error.message };
  }
};

const closeSignal = async (signalId, result) => {
  try {
    const signal = await Signal.findById(signalId);
    if (!signal) {
      return { error: 'Signal not found' };
    }
    
    signal.status = 'closed';
    signal.result = result;
    
    // Calculate profit percentage based on ROI and result
    const profitPercentage = result === 'profit' ? signal.roi : 0;
    signal.profitPercentage = profitPercentage;
    
    await signal.save();
    
    // Update all active trades for this signal
    const trades = await SignalTrade.find({
      signal: signalId,
      status: 'active'
    }).populate('user');
    
    const { sendNotification } = require('./notificationService');
    
    for (const trade of trades) {
      trade.status = 'closed';
      trade.result = result;
      trade.closedAt = new Date();
      
      let userProfitLoss = 0;
      
      if (result === 'profit') {
        const profit = (trade.amount * signal.roi) / 100;
        trade.profitLoss = profit;
        userProfitLoss = profit;
        
        // Add profit to user balance
        trade.user.balance += trade.amount + profit;
        trade.user.profitBalance = (trade.user.profitBalance || 0) + profit;
      } else {
        trade.profitLoss = -trade.amount;
        userProfitLoss = -trade.amount;
        trade.user.lossBalance = (trade.user.lossBalance || 0) + trade.amount;
      }
      
      await trade.user.save();
      await trade.save();
      
      // Send notification to user
      await sendNotification(trade.user._id, 'signalClosed', {
        title: signal.title,
        result,
        profitPercentage: signal.roi,
        userProfitLoss,
        redirectUrl: '/user/signals'
      });
    }
    
    return { success: 'Signal closed successfully' };
  } catch (error) {
    return { error: error.message };
  }
};

const scheduleSignalActivation = (signalId, openTime) => {
  const cronTime = new Date(openTime);
  const cronExpression = `${cronTime.getMinutes()} ${cronTime.getHours()} ${cronTime.getDate()} ${cronTime.getMonth() + 1} *`;
  
  cron.schedule(cronExpression, async () => {
    await Signal.findByIdAndUpdate(signalId, { status: 'active' });
  });
};

const scheduleSignalClosure = (signalId, closeTime) => {
  const cronTime = new Date(closeTime);
  const cronExpression = `${cronTime.getMinutes()} ${cronTime.getHours()} ${cronTime.getDate()} ${cronTime.getMonth() + 1} *`;
  
  cron.schedule(cronExpression, async () => {
    // Auto-close as loss if not manually closed
    const signal = await Signal.findById(signalId);
    if (signal && signal.status === 'active') {
      await closeSignal(signalId, 'loss');
    }
  });
};

const getActiveSignals = async () => {
  try {
    const signals = await Signal.find({
      status: { $in: ['scheduled', 'active'] }
    }).sort({ openTime: 1 });
    
    return signals;
  } catch (error) {
    return { error: error.message };
  }
};

const getUserSignalTrades = async (userId) => {
  try {
    const trades = await SignalTrade.find({ user: userId })
      .populate('signal', 'title pair entryPrice')
      .sort({ createdAt: -1 });
    
    return trades;
  } catch (error) {
    return { error: error.message };
  }
};

module.exports = {
  createSignal,
  joinSignal,
  closeSignal,
  getActiveSignals,
  getUserSignalTrades
};