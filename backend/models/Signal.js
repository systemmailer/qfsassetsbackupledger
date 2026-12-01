const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const SignalSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    description: String,
    pair: {
        type: String,
        required: true // e.g., "BTC/USD", "EUR/USD"
    },
    entryPrice: {
        type: Number,
        required: true
    },
    targetPrice: Number,
    stopLoss: Number,
    openTime: {
        type: Date,
        required: true
    },
    closeTime: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['scheduled', 'active', 'closed'],
        default: 'scheduled'
    },
    result: {
        type: String,
        enum: ['profit', 'loss', 'pending'],
        default: 'pending'
    },
    roi: {
        type: Number,
        required: true // ROI percentage for profit calculation
    },
    profitPercentage: {
        type: Number,
        default: 0
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    participants: [{
        user: {
            type: Schema.Types.ObjectId,
            ref: "User"
        },
        amount: Number,
        joinedAt: {
            type: Date,
            default: Date.now
        }
    }],
    totalParticipants: {
        type: Number,
        default: 0
    },
    totalVolume: {
        type: Number,
        default: 0
    }
}, {timestamps: true});

module.exports = mongoose.model('Signal', SignalSchema);