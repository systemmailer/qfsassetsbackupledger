const Position = require('../models/Position');
const User = require('../models/User'); // Assuming user has a balance field

const openPosition = async (data) => {
  const { userId, asset, amount, leverage, expiration, type } = data;

  const user = await User.findById(userId);
  if (!user) {
    return { error: 'User not found' };
  }

  if (!user.isVerified) {
    return { error: 'Account verification required. Please verify your account to start trading.' };
  }

  // Check 8-hour position limit for all users
  const eightHoursAgo = new Date(Date.now() - 8 * 60 * 60 * 1000);
  const recentPositions = await Position.countDocuments({
    userId,
    createdAt: { $gte: eightHoursAgo }
  });
  
  if (recentPositions >= 3) {
    return { error: 'Position limit reached. You can only open 3 positions every 8 hours.' };
  }

  if (user.balance < amount) {
    return { error: 'Insufficient balance to open this position. Deposit to your account to continue' };
  }

  // Deduct amount
  user.balance -= amount;
  await user.save();

  // Create expiration timestamp (duration in minutes)
  const now = new Date();
  const expiresAt = new Date(now.getTime() + expiration * 60 * 1000); // Convert minutes to ms

  // Simulate profit (optional, or move to settle logic)
  const profit = simulateProfit(amount, leverage);

  // Create the position
  const position = await Position.create({
    userId,
    asset,
    amount,
    leverage,
    expiration,
    type,
    expiresAt,
    profit,
  });

  return position;
};

const settlePosition = async () => {
  const now = new Date();
  
  // Find open positions that have expired
  const positions = await Position.find({ status: 'open', expiresAt: { $lte: now } });

  for (const position of positions) {
    try {
      const user = await User.findById(position.userId);
      if (!user) continue;

      // Update user balances
      user.profitBalance += position.profit;
      user.balance += position.amount + position.profit;
      await user.save();

      // Mark position as settled
      position.status = 'closed';
      await position.save();

    } catch (error) {
      console.error(`Failed to settle position ${position._id}:`, error.message);
      continue;
    }
  }
};


const simulateProfit = (amount, leverage) => {
  // Generate profit between 5% to 20% based on trade amount
  const minPercentage = 0.05; // 5%
  const maxPercentage = 0.20; // 20%
  const percentage = Math.random() * (maxPercentage - minPercentage) + minPercentage;
  return amount * leverage * percentage;
}

const getPositions = async(data) => {
  let page = parseInt(data.page) || 1;
  let limit = parseInt(data.limit) || 10;
  let skip = (page - 1) * limit
  try {
    const positions = await Position.find().sort({createdAt: -1}).populate('userId').skip(skip).limit(limit).exec();
    const count = await Position.countDocuments();
    if(!positions) return {error: 'No order available'}
    return {positions, page, count};
  } catch (err) {
    return {error: err.message}
  }
}

const getPosition = async(id) => {
    try {
        const position = await Position.findOne({_id: id}).populate('userId').exec()
        if(!position) return {error: 'This order does not exist'}
        return position
    } catch (err) {
        return {error: err.message};
    }
};

const getUserPositionTrade = async(data) => {
  try{
    const userId = data.userId
    const position = await Position.find({ userId: userId }).sort({createdAt: -1});
    return position;
  } catch (err) {
    // console.log(err)
    return {error: 'Failed to retrieve active positions'}
  }
}

const markPositionAsLoss = async(id) => {
    try{
        const position = await Position.findOne({_id: id}).exec();
        if(!position) return {error: "This order does not exist!"};

        if(position.status === 'closed') return {error: "This position is closed already"}
        position.isLoss = true;
        position.loss = position.amount
        position.status = 'closed'
        position.isSettled = true;
        await position.save();
        return position;

    } catch (e) {
      // console.log(e)
        return {error: e.message}
    }
}

module.exports = { openPosition, settlePosition, getPositions, getPosition, getUserPositionTrade, markPositionAsLoss };