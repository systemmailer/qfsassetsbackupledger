const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const QFSAgencySchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  amountScammed: { type: Number, required: true },
  address: { type: String, required: true },
  description: { type: String, required: true },
  scamWebsiteUrl: { type: String, default: '' },
  acceptTerms: { type: Boolean, required: true, default: false },
  status: {
    type: String,
    enum: ['pending', 'under_review', 'resolved', 'rejected'],
    default: 'pending',
  },
}, { timestamps: true });

module.exports = mongoose.model('QFSAgency', QFSAgencySchema);
