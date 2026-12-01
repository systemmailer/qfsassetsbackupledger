const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const User = require('./User');

const ClientSchema = User.discriminator('Client', new Schema({
 username: {
    type: String,
    required: true
  },
  balance: {
    type: Number,
    default: 0
  },
  tradingBalance: {
    type: Number,
    default: 0
  },
  pendingBalance: {
    type: Number,
    default: 0
  },
  profitBalance: {
    type: Number,
    default: 0
  },
  idType: {
    type: String,
  },
  idNumber: {
    type: String,
  },
  idImage: {
    type: String,
  },
  country: {
    type: String,
  },
  address: {
    type: String,
  },
  plan: {
    type: Schema.Types.ObjectId,
    ref: "InvestmentPlan"
  },
  transactions: [{
    type: Schema.Types.ObjectId,
    ref: "Transaction",
  }],
  maintenanceAlert: { type: Boolean, default: false },
  maintenanceAlertMessage: { type: String, default: "" },
  securityAlert: {type: Boolean, default: false},
  securityAlertMessage: { type: String, default: "" },
  planUpgradeAlert: {type: Boolean, default: false},
  planUpgradeAlertMessage: { type: String, default: "" },
  referralCode: { type: String, unique: true }, // Each user gets a unique code
  referrer: { type: mongoose.Schema.Types.ObjectId, ref: "Client", default: null }, // Store the referrer ID
  bonus: { type: Number, default: 0 }, // Reward balance
  investmentBalance: { type: Number, default: 0 }, // Investment account
  aiTradingProfit: { type: Number, default: 0 } // Cumulative AI trading profit credited by admin
}))
module.exports = ClientSchema;