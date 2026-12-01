

const {
    getWithdrawals,
    createWithdrawal,
    getWithdrawal,
    withdrawalStatus,
    getWithdrawalsByUser
} = require('../services/withdrawalService');
const { sendEmail } = require('../services/notificationService');
const crypto = require('crypto');

// Store verification codes in app.locals (consistent with auth.js, survives across requests)
// Key: email, Value: { code, expires }

const handleSendVerificationCode = async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({error: 'Email is required'});
    
    try {
        // Generate 6-digit code
        const store = req.app.locals.withdrawalOtpStore = req.app.locals.withdrawalOtpStore || {};
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        store[email] = { code, expires: Date.now() + 10 * 60 * 1000 };
        
        // Send email
        const emailResult = await sendEmail(
            email,
            'Withdrawal Verification Code',
            `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #2563eb;">Withdrawal Verification</h2>
                <p>Your withdrawal verification code is:</p>
                <div style="background: #f3f4f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
                    <h1 style="color: #1f2937; font-size: 32px; margin: 0; letter-spacing: 4px;">${code}</h1>
                </div>
                <p>This code will expire in 10 minutes.</p>
                <p style="color: #6b7280; font-size: 14px;">If you didn't request this withdrawal, please ignore this email.</p>
            </div>
            `
        );
        
        if (!emailResult.success) {
            return res.status(500).json({error: 'Failed to send verification code'});
        }
        
        return res.status(200).json({success: 'Verification code sent to your email'});
    } catch (error) {
        return res.status(500).json({error: 'Failed to send verification code'});
    }
};

const handleVerifyCode = async (req, res) => {
    const { email, code } = req.body;
    if (!email || !code) return res.status(400).json({error: 'Email and code are required'});
    
    const store = req.app.locals.withdrawalOtpStore || {};
    const storedData = store[email];
    
    if (!storedData) {
        return res.status(400).json({error: 'No verification code found. Please request a new one.'});
    }
    
    if (Date.now() > storedData.expires) {
        delete store[email];
        return res.status(400).json({error: 'Verification code has expired. Please request a new one.'});
    }
    
    if (storedData.code !== code) {
        return res.status(400).json({error: 'Invalid verification code'});
    }
    
    delete store[email];
    
    return res.status(200).json({success: 'Code verified successfully'});
};

const handleCreateWithdrawal = async (req, res) => {
    const { amount, user, address, coin, linkedWallet } = req.body;
    if (!amount || Number(amount) <= 0 || !user || !address)
        return res.status(400).json({ error: 'Valid amount, user and address are required' })
    
    // Check KYC Level 3 and withdrawal permission
    const User = require('../models/User');
    const userDoc = await User.findById(user);
    
    if (!userDoc) {
        return res.status(404).json({error: 'User not found'});
    }
    
    if (userDoc.kycLevel < 3 || userDoc.kycStatus !== 'approved') {
        return res.status(403).json({error: 'KYC Level 3 verification required for withdrawals'});
    }
    
    if (!userDoc.withdrawalEnabled) {
        return res.status(403).json({error: 'Withdrawals are disabled for your account. Contact support.'});
    }
    
    const data = req.body
    const result = await createWithdrawal(data)
    if(result.error) return res.status(500).json({error: result.error})
    return res.status(201).json({success: 'Withdrawal created successfully', data: result})
}

const handleGetWithdrawals = async (req, res) => {
    const data = {
        page: req.query.page || 1,
        limit: req.query.limit || 10
    }
    const result = await getWithdrawals(data)
    if(result.error) return res.status(500).json({error: result.error})
    
    return res.status(200).json(result)
}


const handleGetWithdrawal = async (req, res) => {
    if(!req.params.id) return res.status(400).json({error: 'Withdrawal id required'})

    const _id = req.params.id;
    const result = await getWithdrawal(_id)
    if(result.error) return res.status(500).json({error: result.error})
    return res.status(200).json({success: 'Withdrawal fetched successfully', data: result})
}

const handleWithdrawalStatus = async (req, res) => {
    if(!req.params.id) return res.status(400).json({error: 'Withdrawal id required'})

    const _id = req.params.id;
    const status = req.body.status;
    const result = await withdrawalStatus(_id, status)
    if(result.error) return res.status(500).json({error: result.error})
    return res.status(200).json(result)
}
const handleGetWithdrawalsByUser= async (req, res) => {
    // console.log(req.params.id)
    const data = {
      page: req.query.page,
      limit: req.query.limit,
      userId: req.params.id,
    };
    const withdrawals = await getWithdrawalsByUser(data);
    if (!withdrawals)
      return res.status(404).json({ message: "Withdrawals not found" });
    return res.status(200).json(withdrawals);
  };
module.exports = {
    handleCreateWithdrawal,
    handleGetWithdrawals,
    handleGetWithdrawal,
    handleWithdrawalStatus,
    handleGetWithdrawalsByUser,
    handleSendVerificationCode,
    handleVerifyCode
}