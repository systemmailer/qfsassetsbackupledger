const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const CardSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  cardType: {
    type: String,
    enum: ['virtual', 'physical', 'premium'],
    default: 'virtual',
  },
  deliveryAddress: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'approved', 'shipped', 'delivered', 'rejected'],
    default: 'pending',
  },
  cardCode: { type: String, default: '' },
  adminNotes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Card', CardSchema);
