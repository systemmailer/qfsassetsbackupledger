const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const TRBSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  walletAddress: { type: String, required: true },
  network: {
    type: String,
    enum: ['ethereum', 'bsc', 'polygon', 'solana', 'other'],
    default: 'ethereum',
  },
  amountUSD: { type: Number, required: true },
  trbAmount: { type: Number, default: 0 },
  txHash: { type: String, default: '' },
  proofOfPayment: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'delivered', 'rejected'],
    default: 'pending',
  },
  adminNotes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('TRB', TRBSchema);
