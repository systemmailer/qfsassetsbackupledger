const User = require('../models/User');

const toggleWithdrawalAccess = async (userId, enabled) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      return { error: 'User not found' };
    }

    user.withdrawalEnabled = enabled;
    await user.save();

    // Send notification
    const { sendNotification } = require('./notificationService');
    await sendNotification(userId, 'withdrawalToggle', {
      enabled,
      message: enabled 
        ? 'Withdrawal access has been enabled for your account.' 
        : 'Withdrawal access has been disabled for your account. Contact support for assistance.'
    });

    return { 
      success: `Withdrawal access ${enabled ? 'enabled' : 'disabled'} successfully`,
      user: {
        _id: user._id,
        withdrawalEnabled: user.withdrawalEnabled
      }
    };
  } catch (error) {
    return { error: error.message };
  }
};

const getUserDetails = async (userId) => {
  try {
    const user = await User.findById(userId).select('-password -refreshToken');
    if (!user) {
      return { error: 'User not found' };
    }

    return { user };
  } catch (error) {
    return { error: error.message };
  }
};

module.exports = {
  toggleWithdrawalAccess,
  getUserDetails
};