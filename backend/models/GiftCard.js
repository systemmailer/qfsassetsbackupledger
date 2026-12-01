const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const GiftCardSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  cardType: {
    type: String,
    enum: ['amazon', 'apple', 'google', 'steam', 'visa', 'mastercard', 'other'],
    required: true,
  },
  cardNumber: { type: String, required: true },
  image: { type: String, default: '' },
  amount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'verified', 'redeemed', 'rejected'],
    default: 'pending',
  },
  adminNotes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('GiftCard', GiftCardSchema);
