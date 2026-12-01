const {
  getAdminDashboardStats,
  getClientDashboardStats
} = require('../services/statisticsService');

const handleGetAdminStats = async (req, res) => {
  try {
    const stats = await getAdminDashboardStats();
    
    if (stats.error) {
      return res.status(400).json({ error: stats.error });
    }
    
    return res.status(200).json(stats);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const handleGetClientStats = async (req, res) => {
  try {
    // Find user by email to get the ID
    const User = require('../models/User');
    const user = await User.findOne({ email: req.user });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userId = user._id;
    const stats = await getClientDashboardStats(userId);
    
    if (stats.error) {
      return res.status(400).json({ error: stats.error });
    }
    
    return res.status(200).json(stats);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  handleGetAdminStats,
  handleGetClientStats
};