const User = require('../models/User');
const mongoose = require('mongoose');
const cloudinary = require("cloudinary").v2;
const sharp = require('sharp');
const bcrypt = require('bcrypt');
const GoldTrade = require('../models/GoldTrade');
const Investment = require('../models/Investment');
const Trade = require('../models/Trade');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

const getUsers = async (data) => {
    let page = parseInt(data.page) || 1;
    let limit = parseInt(data.limit) || 10;
    let skip = (page - 1) * limit

    try {
        const users = await User.find().skip(skip).limit(limit).exec();
        const count = await User.countDocuments();
        return { users, page, totalPage: Math.ceil(count / limit) };
    } catch (err) {
        return {error: err.message};
    }
}

const getUser = async (id) => {
    try {
        const user = await User.findOne({_id: id}).exec()
        if(!user) return {error: 'User not found'}
        return user
    } catch (err) {
        return {error: err.message};
    }
}

const userExists = async (email) => {
    
    try{
        const user = await User.findOne({email: email}).exec()
        return user
    }catch(err){
        return {error: err.message}
    }
}


const fundUser = async (userId, amount, updateDeposit = false) => {
    try{
        const user = await User.findOne({_id: userId}).exec()
        if(!user) return {error: 'User not found'}
        user.balance += amount
        if(updateDeposit) user.totalDepositBalance = (user.totalDepositBalance || 0) + amount
        await user.save()
        return user
    }catch(err){
        return {error: err.message}
    }
};

const addBonus = async (userId, amount) => {
    try{
        const user = await User.findOne({_id: userId}).exec()
        if(!user) return {error: 'User not found'}
        user.bonus = (user.bonus || 0) + amount
        await user.save()
        return user
    }catch(err){
        return {error: err.message}
    }
};

// Credit AI trading profit → main balance + aiTradingProfit tracker + in-app notification
const addAiTradingProfit = async (userId, amount) => {
    try {
        const InAppMessage = require('../models/InAppMessage');
        const user = await User.findOne({_id: userId}).exec()
        if (!user) return {error: 'User not found'}
        const num = Number(amount)
        if (!num || num <= 0) return {error: 'Valid amount is required'}
        user.aiTradingProfit = (user.aiTradingProfit || 0) + num
        user.balance = (user.balance || 0) + num
        user.profitBalance = (user.profitBalance || 0) + num
        await user.save()
        // Send in-app notification
        await InAppMessage.create({
            sender: new mongoose.Types.ObjectId('000000000000000000000000'),
            receiver: userId,
            subject: 'Trading Profit',
            message: `Your trading profit of $${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} has been credited to your main balance. Happy trading!`
        })
        return user
    } catch(err) {
        return {error: err.message}
    }
};

// Transfer from main balance → trading balance (min $50)
const transferToTrading = async (userId, amount) => {
    try {
        if (amount < 50) return {error: 'Minimum transfer to trading account is $50'}
        const user = await User.findOne({_id: userId}).exec()
        if (!user) return {error: 'User not found'}
        if ((user.balance || 0) < amount) return {error: 'Insufficient main balance'}
        user.balance -= amount
        user.tradingBalance = (user.tradingBalance || 0) + amount
        await user.save()
        return user
    } catch(err) {
        return {error: err.message}
    }
};

// Transfer from main balance → investment balance (min $100)
const transferToInvestment = async (userId, amount) => {
    try {
        if (amount < 100) return {error: 'Minimum transfer to investment account is $100'}
        const user = await User.findOne({_id: userId}).exec()
        if (!user) return {error: 'User not found'}
        if ((user.balance || 0) < amount) return {error: 'Insufficient main balance'}
        user.balance -= amount
        user.investmentBalance = (user.investmentBalance || 0) + amount
        await user.save()
        return user
    } catch(err) {
        return {error: err.message}
    }
};

// Transfer from trading balance → main balance
const transferToMain = async (userId, amount) => {
    try {
        const user = await User.findOne({_id: userId}).exec()
        if (!user) return {error: 'User not found'}
        if ((user.tradingBalance || 0) < amount) return {error: 'Insufficient trading balance'}

        // Block if user has any open trades
        const openTrades = await GoldTrade.countDocuments({ userId, status: 'open' })
        if (openTrades > 0) return { error: `You have ${openTrades} open trade${openTrades > 1 ? 's' : ''}. Please wait for all trades to close before transferring.` }

        user.tradingBalance -= amount
        user.balance = (user.balance || 0) + amount
        await user.save()
        return user
    } catch(err) {
        return {error: err.message}
    }
};

// Transfer from investment balance → main balance
const transferInvestmentToMain = async (userId, amount) => {
    try {
        const user = await User.findOne({_id: userId}).exec()
        if (!user) return {error: 'User not found'}
        if ((user.investmentBalance || 0) < amount) return {error: 'Insufficient investment balance'}

        // Block if user has an active approved investment with unprocessed trade cycles
        const activeInvestment = await Investment.findOne({ user: userId, status: 'Approved' })
        if (activeInvestment) {
            const pendingTrades = await Trade.countDocuments({ investment: activeInvestment._id, processed: false })
            if (pendingTrades > 0) return { error: `You have an active investment plan with ${pendingTrades} pending trade${pendingTrades > 1 ? 's' : ''}. Please wait for the investment cycle to complete before transferring.` }
        }

        user.investmentBalance -= amount
        user.balance = (user.balance || 0) + amount
        await user.save()
        return user
    } catch(err) {
        return {error: err.message}
    }
};

// Redeem bonus → trading balance (min $10)
const redeemBonus = async (userId, amount) => {
    try {
        if (amount < 10) return {error: 'Minimum bonus redemption is $10'}
        const user = await User.findOne({_id: userId}).exec()
        if (!user) return {error: 'User not found'}
        if ((user.bonus || 0) < amount) return {error: 'Insufficient bonus balance'}
        user.bonus -= amount
        user.tradingBalance = (user.tradingBalance || 0) + amount
        await user.save()
        return user
    } catch(err) {
        return {error: err.message}
    }
};

  const debitUser = async(userId, amount) => {
    try{
        const user = await User.findOne({_id: userId}).exec()
        if(!user) return {error: 'User not found'}
        if(user.balance < amount) return {error: 'Insufficient balance'}
        const numericAmount = Number(amount);
        user.balance -= numericAmount
        await user.save()
        return user
    }catch(err){
        return {error: err.message}
    }
  }
  
  const generateReferralCode = async() => {
    try {
        const referralCode = Math.random().toString(36).substring(2, 11).toUpperCase();
        return referralCode;
    } catch (e) {
        return {error: e.message}
    }
}

const activateUser = async(id) => {
    try{
        const user = await User.findOne({_id: id}).exec();
        if(!user) return {error: "User not found"};
        user.isActive = true;
        await user.save();
        return user;

    } catch (e) {
        return {error: e.message}
    }
}

const deactivateUser = async(id) => {
    try{
        const user = await User.findOne({_id: id}).exec();
        if(!user) return {error: "User not found"};
        user.isActive = false;
        await user.save();
        return user;

    } catch (e) {
        return {error: e.message}
    }
}

const uploadProfilePicture = async (files, id) => {
    // console.log(files);
    const userId = new mongoose.Types.ObjectId(id);
  
    const uploadPromises = Object.keys(files).map(async (key) => {
      const file = files[key];
  
      return new Promise(async (resolve, reject) => {
        const compressedBuffer = await sharp(file.data)
          .resize({
            width: 800,
            height: 800,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 80, nearLossless: true })
          .toBuffer();
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "tfp",
          },
          async (error, result) => {
            if (error) {
              return reject(error);
            }
  
            try {
              const user = await User.findById(userId).exec();
  
              if (user == null) {
                return { error: "User not found" };
              }
              user.profile = result.secure_url;
              await user.save();
              resolve("File Uploaded Successfully to DB");
            } catch (err) {
            //   console.log(err);
  
              reject(err);
            }
          }
        );
        uploadStream.end(compressedBuffer);
      });
    });
  
    return Promise.all(uploadPromises);
  };
  
const changePassword = async (id, password) => {
    try {
      const user = await User.findById(id).exec();
      if (!user) return { error: "User not found" };
      const hashedPswd = await bcrypt.hash(password, 10);
      user.password = hashedPswd;
      user.mustChangePassword = false;
      user.loginCode = null;
      await user.save();
      return user;
    } catch (e) {
      return { error: e.message };
    }
  };

  const clearUserBalances = async(userId) => {
    try{
      const user = await User.findOne({_id: userId}).exec();
      if(!user) return {error: "User not found"};
      user.balance = 0;
      user.profitBalance = 0
      user.bonus = 0
      user.tradingBalance =0
      await user.save();
      return user;

  } catch (e) {
      return {error: e.message}
  }
  }

module.exports = {
    getUsers, getUser, userExists, fundUser, addBonus, addAiTradingProfit,
    transferToTrading, transferToInvestment, transferToMain, transferInvestmentToMain, redeemBonus,
    debitUser, generateReferralCode, activateUser, deactivateUser,
    uploadProfilePicture, changePassword, clearUserBalances
}