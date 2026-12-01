const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const FourOOneKSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  accountType: {
    type: String,
    enum: ['401k', 'ira'],
    required: true,
  },
  // 401k fields
  employerName: { type: String, default: '' },
  employeeId: { type: String, default: '' },
  contributionAmount: { type: Number, default: 0 },
  // IRA fields
  retirementAge: { type: Number, default: null },
  iraType: {
    type: String,
    enum: ['traditional', 'roth', ''],
    default: '',
  },
  // Shared
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  annualIncome: { type: Number, default: 0 },
  investmentGoal: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'active', 'suspended', 'closed'],
    default: 'pending',
  },
}, { timestamps: true });

module.exports = mongoose.model('FourOOneK', FourOOneKSchema);
