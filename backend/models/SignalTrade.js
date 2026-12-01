const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const SignalTradeSchema = new Schema({
    signal: {
        type: Schema.Types.ObjectId,
        ref: "Signal",
        required: true
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'closed'],
        default: 'active'
    },
    result: {
        type: String,
        enum: ['profit', 'loss', 'pending'],
        default: 'pending'
    },
    profitLoss: {
        type: Number,
        default: 0
    },
    closedAt: Date
}, {timestamps: true});

// Auto-delete trades older than 7 days
SignalTradeSchema.index({ createdAt: 1 }, { expireAfterSeconds: 604800 }); // 7 days

module.exports = mongoose.model('SignalTrade', SignalTradeSchema);