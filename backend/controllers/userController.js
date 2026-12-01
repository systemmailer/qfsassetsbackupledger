
const {
    getUsers, getUser, fundUser, addBonus, addAiTradingProfit,
    transferToTrading, transferToInvestment, transferToMain, transferInvestmentToMain, redeemBonus,
    debitUser, activateUser, deactivateUser, uploadProfilePicture, changePassword, clearUserBalances
} = require('../services/userService')
const User = require('../models/User')
const {sendPswdResetEmail} = require('../services/emailService')
const bcrypt = require("bcrypt");
const { generateVerificationToken, verifyToken } = require("../services/tokenService");

const Client = require('../models/Client')

const handleGetMe = async (req, res) => {
    // req.user is set by verifyJwt to the user's email
    const user = await Client.findOne({ email: req.user }).select('-password -refreshToken -passwordResetToken -unhashedPswd')
        || await User.findOne({ email: req.user }).select('-password -refreshToken -passwordResetToken -unhashedPswd')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.status(200).json(user)
}

const handleGetUSers = async (req, res) => {
    const data = {
        page: req.query.page,
        limit: req.query.limit
    }

    const result = await getUsers(data)
    if(result.error) return res.status(500).send(result.error)
    res.status(200).json(result)
}

const handleGetUser = async (req, res) => {
    if(!req.params.id) return res.status(400).send('id is required')
    const _id = req.params.id
    const result = await getUser(_id)
    if(result.error) return res.status(500).send(result.error)
    res.status(200).json(result)
}

const handleFundUser = async (req, res) => {
    if(!req.params.id) return res.status(400).send('id is required')
    const _id = req.params.id
    const numericAmount = Number(req.body.amount);
    const result = await fundUser(_id, numericAmount, true)  // true = also update totalDepositBalance
    if(result.error) return res.status(500).send(result.error)
    res.status(200).json(result)
}

const handleDebitUser = async (req, res) => {
    if(!req.params.id) return res.status(400).send('id is required')
    const _id = req.params.id
    const amount = req.body.amount
    const numericAmount = Number(amount);
    const result = await debitUser(_id, numericAmount)
    if(result.error) return res.status(500).send(result.error)
    res.status(200).json(result)
}

const requestPswdReset = async (req, res) => {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }
    const token = generateVerificationToken(user._id);
    // Mark any previous reset token as unused so the new one is fresh
    user.passwordResetUsed = false;
    await user.save();
    await sendPswdResetEmail(email, token);
    return res.status(200).json({ message: "Password reset email sent" });
}


const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    // Verify token
    const decoded = verifyToken(token); // Ensure verifyToken function is working correctly
    if (!decoded) return res.status(400).json({ message: "Invalid or expired token" });

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Update password in the database
    const user = await User.findOne({ _id: decoded.userId })
    if (!user) return res.status(404).json({ message: "User not found" });

    // Enforce single-use: reject if token was already consumed
    if (user.passwordResetUsed) return res.status(400).json({ message: "Reset link has already been used" });

    user.password = hashedPassword;
    user.passwordResetUsed = true;
    user.refreshToken = ''; // invalidate all active sessions
    await user.save();

    res.status(200).json({ message: "Password reset successful" });
  } catch (error) {
    // console.error("Error resetting password:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const handleActivateUser = async (req, res) => {
    if(!req.params.id) return res.status(400).json({error: 'Id is required'})

    const _id = req.params.id
    const result = await activateUser(_id)
    if(result.error) return res.status(400).json({error: result.error})
    return res.status(200).json(result)
}
const handleDeactivateUser = async (req, res) => {
    if(!req.params.id) return res.status(400).json({error: 'Id is required'})

    const _id = req.params.id
    const result = await deactivateUser(_id)
    if(result.error) return res.status(400).json({error: result.error})
    return res.status(200).json(result)
}

const handleUploadProfilePicture = async (req, res) => {
    if(!req.files) {
        return res.status(400).json({ message: 'Profile picture required' });
      }
      const file = req.files;
      const _id = req.params.id
      const result = await uploadProfilePicture(file, _id);
      if(result.error) return res.status(500).json(result);
      res.status(200).json({Success: "Profile picture uploaded successfully", result});
}

const handleChangePassword = async (req, res) => {
    if(!req.params.id) return res.status(400).json({error: 'User Id is required'})
    const _id = req.params.id
    const password = req.body.password
    const result = await changePassword(_id, password)
    if(result.error) return res.status(500).json({error: result.error})
    return res.status(200).json(result)
}

const handleClearUserBalances = async (req, res) => {
    if(!req.params.id) return res.status(400).send('id is required')
    
    const _id = req.params.id
    const result = await clearUserBalances(_id)
    if(result.error) return res.status(400).json({error: result.error})
    return res.status(200).json(result)
}

const handleTransferToInvestment = async (req, res) => {
    if(!req.params.id) return res.status(400).json({error: 'id is required'})
    const amount = Number(req.body.amount)
    if(!amount || amount <= 0) return res.status(400).json({error: 'Valid amount is required'})
    const result = await transferToInvestment(req.params.id, amount)
    if(result.error) return res.status(400).json({error: result.error})
    res.status(200).json(result)
}

const handleTransferInvestmentToMain = async (req, res) => {
    if(!req.params.id) return res.status(400).json({error: 'id is required'})
    const amount = Number(req.body.amount)
    if(!amount || amount <= 0) return res.status(400).json({error: 'Valid amount is required'})
    const result = await transferInvestmentToMain(req.params.id, amount)
    if(result.error) return res.status(400).json({error: result.error})
    res.status(200).json(result)
}

const handleTransferToTrading = async (req, res) => {
    if(!req.params.id) return res.status(400).json({error: 'id is required'})
    const amount = Number(req.body.amount)
    if(!amount || amount <= 0) return res.status(400).json({error: 'Valid amount is required'})
    const result = await transferToTrading(req.params.id, amount)
    if(result.error) return res.status(400).json({error: result.error})
    res.status(200).json(result)
}

const handleTransferToMain = async (req, res) => {
    if(!req.params.id) return res.status(400).json({error: 'id is required'})
    const amount = Number(req.body.amount)
    if(!amount || amount <= 0) return res.status(400).json({error: 'Valid amount is required'})
    const result = await transferToMain(req.params.id, amount)
    if(result.error) return res.status(400).json({error: result.error})
    res.status(200).json(result)
}

const handleRedeemBonus = async (req, res) => {
    if(!req.params.id) return res.status(400).json({error: 'id is required'})
    const amount = Number(req.body.amount)
    if(!amount || amount <= 0) return res.status(400).json({error: 'Valid amount is required'})
    const result = await redeemBonus(req.params.id, amount)
    if(result.error) return res.status(400).json({error: result.error})
    res.status(200).json(result)
}

const handleAddAiTradingProfit = async (req, res) => {
    if(!req.params.id) return res.status(400).send('id is required')
    const amount = Number(req.body.amount)
    if(!amount || amount <= 0) return res.status(400).json({error: 'Valid amount is required'})
    const result = await addAiTradingProfit(req.params.id, amount)
    if(result.error) return res.status(500).json({error: result.error})
    res.status(200).json(result)
}

const handleAddBonus = async (req, res) => {
    if(!req.params.id) return res.status(400).send('id is required')
    const _id = req.params.id
    const amount = req.body.amount
    const numericAmount = Number(amount);
    if(!numericAmount || numericAmount <= 0) return res.status(400).json({error: 'Valid amount is required'})
    const result = await addBonus(_id, numericAmount)
    if(result.error) return res.status(500).json({error: result.error})
    res.status(200).json(result)
}

const handleGetUpgradeRequests = async (req, res) => {
    try {
        const users = await User.find({ planUpgradeAlert: true }).populate('plan').exec();
        return res.status(200).json({ users });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}

const handleFixTotalDeposit = async (req, res) => {
    if(!req.params.id) return res.status(400).send('id is required')
    const amount = Number(req.body.amount)
    if(!amount || amount <= 0) return res.status(400).json({ error: 'Valid amount is required' })
    try {
        const user = await User.findById(req.params.id)
        if(!user) return res.status(404).json({ error: 'User not found' })
        user.totalDepositBalance = (user.totalDepositBalance || 0) + amount
        await user.save()
        return res.status(200).json(user)
    } catch(err) {
        return res.status(500).json({ error: err.message })
    }
}

module.exports = {
    handleGetMe,
    handleGetUSers,
    handleGetUser,
    handleFundUser,
    handleDebitUser,
    requestPswdReset,
    resetPassword,
    handleActivateUser,
    handleDeactivateUser,
    handleUploadProfilePicture,
    handleChangePassword,
    handleClearUserBalances,
    handleGetUpgradeRequests,
    handleAddBonus,
    handleAddAiTradingProfit,
    handleTransferToTrading,
    handleTransferToMain,
    handleTransferToInvestment,
    handleTransferInvestmentToMain,
    handleRedeemBonus,
    handleFixTotalDeposit
}