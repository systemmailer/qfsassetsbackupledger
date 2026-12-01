const {
  createSignal,
  joinSignal,
  closeSignal,
  getActiveSignals,
  getUserSignalTrades
} = require('../services/signalService');

const handleCreateSignal = async (req, res) => {
  // Find user by email to get the ID
  const User = require('../models/User');
  const admin = await User.findOne({ email: req.user });
  if (!admin) {
    return res.status(404).json({ error: 'Admin not found' });
  }
  
  const adminId = admin._id;
  const signalData = req.body;
  
  const response = await createSignal(signalData, adminId);
  
  if (response.error) {
    return res.status(400).json({ error: response.error });
  }
  
  return res.status(201).json(response);
};

const handleJoinSignal = async (req, res) => {
  const { id } = req.params;
  const { amount } = req.body;
  
  // Find user by email to get the ID
  const User = require('../models/User');
  const user = await User.findOne({ email: req.user });
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const userId = user._id;
  
  const response = await joinSignal(id, userId, amount);
  
  if (response.error) {
    return res.status(400).json({ error: response.error });
  }
  
  return res.status(200).json(response);
};

const handleCloseSignal = async (req, res) => {
  const { id } = req.params;
  const { result } = req.body;
  
  const response = await closeSignal(id, result);
  
  if (response.error) {
    return res.status(400).json({ error: response.error });
  }
  
  return res.status(200).json(response);
};

const handleGetActiveSignals = async (req, res) => {
  const response = await getActiveSignals();
  
  if (response.error) {
    return res.status(400).json({ error: response.error });
  }
  
  return res.status(200).json(response);
};

const handleGetUserSignalTrades = async (req, res) => {
  // Find user by email to get the ID
  const User = require('../models/User');
  const user = await User.findOne({ email: req.user });
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const userId = user._id;
  
  const response = await getUserSignalTrades(userId);
  
  if (response.error) {
    return res.status(400).json({ error: response.error });
  }
  
  return res.status(200).json(response);
};

module.exports = {
  handleCreateSignal,
  handleJoinSignal,
  handleCloseSignal,
  handleGetActiveSignals,
  handleGetUserSignalTrades
};