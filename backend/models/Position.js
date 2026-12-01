const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const PositionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true, ref: "User", },
  asset: { type: String, required: true },
  amount: { type: Number, required: true },
  leverage: { type: Number, required: true },
  expiration: { type: Number, required: true }, // in minutes
  type: { type: String, enum: ['buy', 'sell'], required: true },
  profit: { type: Number, default: 0 },
  loss: { type: Number, default: 0 },
  isSettled: { type: Boolean, default: false },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  expiresAt: { type: Date, required: true },
  isLoss: { type: Boolean, default: false }
}, {timestamps: true});

module.exports = mongoose.model('Position', PositionSchema);
