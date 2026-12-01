const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const options = {
  discriminatorKey: 'type'
}
const UserSchema = new Schema({
 firstname: {
    type: String,
    required: true
  },
  lastname: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  profile: {
    type: String
  },
  searchString: {
    type: String
  },
  refreshToken: {
    type: String,
  },
  kycLevel: {
    type: Number,
    enum: [0, 1, 2, 3],
    default: 0
  },
  kycStatus: {
    type: String,
    enum: ['none', 'pending', 'approved', 'rejected'],
    default: 'none'
  },
  withdrawalEnabled: {
    type: Boolean,
    default: false
  },
  // Balance tracking
  totalDepositBalance: {
    type: Number,
    default: 0
  },
  totalWithdrawalBalance: {
    type: Number,
    default: 0
  },
  totalInvestmentBalance: {
    type: Number,
    default: 0
  },
  activeInvestmentBalance: {
    type: Number,
    default: 0
  },
  // Notification preferences
  emailNotifications: {
    type: Boolean,
    default: true
  },
  inAppNotifications: {
    type: Boolean,
    default: true
  },
  // Crypto holdings — tracks which coins user deposited with
  cryptoHoldings: [
    {
      coin: { type: String },              // coingecko id e.g. 'bitcoin'
      coinSymbol: { type: String },        // e.g. 'BTC'
      coinUnits: { type: Number, default: 0 },       // actual coin units held
      priceAtDeposit: { type: Number, default: 0 },  // USD price per coin when deposited
      totalDepositedUSD: { type: Number, default: 0 } // original USD deposited
    }
  ],
  loginCode: { type: String, default: null },
  mustChangePassword: { type: Boolean, default: false },
  failedLoginAttempts: { type: Number, default: 0 },
  lockedUntil: { type: Date, default: null },
  passwordResetToken: { type: String, default: null },
  passwordResetUsed: { type: Boolean, default: false }
},{timestamps: true, ...options});

const User = mongoose.model('User', UserSchema);

module.exports = User;