const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const StoreOrderSchema = new Schema({
    user:          { type: Schema.Types.ObjectId, ref: 'User', required: true },
    product:       { type: Schema.Types.ObjectId, ref: 'Store', required: true },
    paymentMethod: { type: String, enum: ['crypto', 'giftcard'], required: true },
    methodName:    { type: String, default: '' },
    depositId:     { type: Schema.Types.ObjectId, ref: 'Transaction', default: null },
    refCode:       { type: String, required: true },
    status:        { type: String, enum: ['pending', 'completed', 'declined'], default: 'pending' },
    adminNotes:    { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('StoreOrder', StoreOrderSchema);
