const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const Transaction = require('./Transaction');

const DepositSchema = Transaction.discriminator('Deposit', new Schema({
    depositMethod: {
        type: Schema.Types.ObjectId,
        ref: 'DepositMethod',
        required: true
    },
    txHash: {
        type: String,
        default: null
    },
    proofOfPayment: {
        type: String,
        default: null
    },
    coinSymbol: {
        type: String,
        default: null
    },
    network: {
        type: String,
        default: null
    }
}));

module.exports = DepositSchema;