const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const RefundSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  serviceType: {
    type: String,
    enum: ['id_me', 'tax_refund', 'general'],
    required: true,
  },
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  lastFourSSN: { type: String, required: true, maxlength: 4 },
  // Tax refund specific
  taxYear: { type: String, default: '' },
  expectedRefundAmount: { type: Number, default: null },
  // General / ID.me
  description: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'processing', 'approved', 'rejected', 'paid'],
    default: 'pending',
  },
  adminNotes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Refund', RefundSchema);
