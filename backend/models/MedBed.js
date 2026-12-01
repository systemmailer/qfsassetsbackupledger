const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const MedBedSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  description: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'completed'],
    default: 'pending',
  },
}, { timestamps: true });

module.exports = mongoose.model('MedBed', MedBedSchema);
