const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const GoldTradeSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    direction: { type: String, enum: ['buy', 'sell'], required: true },
    lotSize: { type: Number, required: true },          // in USD margin
    entryPrice: { type: Number, required: true },       // XAUUSD at open
    exitPrice: { type: Number, default: null },         // XAUUSD at close
    profit: { type: Number, default: 0 },
    loss: { type: Number, default: 0 },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    closedBy: { type: String, enum: ['auto', 'admin'], default: 'auto' },
    adminOverride: { type: Boolean, default: false },   // admin manually set P&L
    autoCloseAt: { type: Date, default: null },         // scheduled auto-close time
    asset: { type: String, default: 'XAUUSD' },         // trading pair
}, { timestamps: true });

module.exports = mongoose.model('GoldTrade', GoldTradeSchema);
