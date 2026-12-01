
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const DepositMethodSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    value: {
        type: String,
        required: true
    },
    network: {
        type: String,
    },
    coinSymbol: {
        type: String,
    },
    minAmount: {
        type: Number,
    },
    maxAmount: {
        type: Number,
    },
    description: {
        type: String,
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {timestamps: true});

module.exports = mongoose.model('DepositMethod', DepositMethodSchema);