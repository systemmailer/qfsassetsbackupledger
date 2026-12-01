const KYC = require('../models/KYC');
const User = require('../models/User');

const submitKYC = async (userId, level, data) => {
  try {
    // console.log('KYC Service - userId:', userId, 'level:', level, 'data:', data);
    let kyc = await KYC.findOne({ user: userId });
    // console.log('KYC Service - existing kyc:', kyc);
    
    if (!kyc) {
      kyc = new KYC({ user: userId, level: 1 });
    }

    // Update based on level
    if (level === 1) {
      kyc.personalInfo = data;
      kyc.level = 1;
    } else if (level === 2) {
      kyc.identityVerification = data;
      kyc.level = 2;
    } else if (level === 3) {
      kyc.addressVerification = data;
      kyc.level = 3;
    }

    // Reset status to pending and clear admin notes for resubmission
    kyc.status = 'pending';
    kyc.submittedAt = new Date();
    kyc.adminNotes = undefined;
    kyc.reviewedAt = undefined;
    kyc.reviewedBy = undefined;
    
    await kyc.save();

    // Update user KYC status
    await User.findByIdAndUpdate(userId, {
      kycLevel: level,
      kycStatus: 'pending'
    });

    // Send in-app notification
    const { sendNotification } = require('./notificationService');
    await sendNotification(userId, 'kycSubmitted', {
      level: level,
      message: `KYC Level ${level} submitted successfully and is under review`
    });

    return { success: 'KYC submitted successfully' };
  } catch (error) {
    return { error: error.message };
  }
};

const reviewKYC = async (kycId, status, adminId, notes) => {
  try {
    const kyc = await KYC.findById(kycId).populate('user');
    if (!kyc) {
      return { error: 'KYC not found' };
    }

    kyc.status = status;
    kyc.reviewedAt = new Date();
    kyc.reviewedBy = adminId;
    kyc.adminNotes = notes;
    
    await kyc.save();

    // Update user status
    const updateData = { kycStatus: status };
    
    // If approved and level 3, enable withdrawals
    if (status === 'approved' && kyc.level === 3) {
      updateData.withdrawalEnabled = true;
    }
    
    await User.findByIdAndUpdate(kyc.user._id, updateData);

    // Send notification
    const { sendNotification } = require('./notificationService');
    const notificationType = status === 'approved' ? 'kycApproved' : 'kycRejected';
    
    await sendNotification(kyc.user._id, notificationType, {
      name: kyc.user.firstname,
      level: kyc.level,
      notes: notes
    });

    return { success: 'KYC reviewed successfully' };
  } catch (error) {
    return { error: error.message };
  }
};

const getKYCByUser = async (userId) => {
  try {
    const kyc = await KYC.findOne({ user: userId });
    return kyc || { level: 0, status: 'none' };
  } catch (error) {
    return { error: error.message };
  }
};

const getAllKYCs = async () => {
  try {
    const kycs = await KYC.find().populate('user', 'firstname lastname email').sort({ submittedAt: -1 });
    return kycs;
  } catch (error) {
    return { error: error.message };
  }
};

module.exports = {
  submitKYC,
  reviewKYC,
  getKYCByUser,
  getAllKYCs
};