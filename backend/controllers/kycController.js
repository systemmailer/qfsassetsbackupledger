const {
  submitKYC,
  reviewKYC,
  getKYCByUser,
  getAllKYCs
} = require('../services/kycService');

const handleSubmitKYC = async (req, res) => {
  const { level } = req.params;
  // console.log('KYC Controller - req.user:', req.user);
  
  // Find user by email to get the ID
  const User = require('../models/User');
  const user = await User.findOne({ email: req.user });
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const userId = user._id;
  // console.log('KYC Controller - userId:', userId);
  const data = req.body;
  // console.log('KYC Controller - data:', data);
  
  const response = await submitKYC(userId, parseInt(level), data);
  
  if (response.error) {
    return res.status(400).json({ error: response.error });
  }
  
  return res.status(200).json(response);
};

const handleReviewKYC = async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;
  
  // Find user by email to get the ID
  const User = require('../models/User');
  const admin = await User.findOne({ email: req.user });
  if (!admin) {
    return res.status(404).json({ error: 'Admin not found' });
  }
  
  const adminId = admin._id;
  
  const response = await reviewKYC(id, status, adminId, notes);
  
  if (response.error) {
    return res.status(400).json({ error: response.error });
  }
  
  return res.status(200).json(response);
};

const handleGetUserKYC = async (req, res) => {
  // Find user by email to get the ID
  const User = require('../models/User');
  const user = await User.findOne({ email: req.user });
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const userId = user._id;
  
  const response = await getKYCByUser(userId);
  
  if (response.error) {
    return res.status(400).json({ error: response.error });
  }
  
  return res.status(200).json(response);
};

const handleGetAllKYCs = async (req, res) => {
  const response = await getAllKYCs();
  
  if (response.error) {
    return res.status(400).json({ error: response.error });
  }
  
  return res.status(200).json(response);
};

module.exports = {
  handleSubmitKYC,
  handleReviewKYC,
  handleGetUserKYC,
  handleGetAllKYCs
};