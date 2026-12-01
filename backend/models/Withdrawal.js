
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const Transaction = require('./Transaction');

const WithdrawalSchema = Transaction.discriminator('Withdrawal', new Schema({
    withdrawalMethod: {
        type: Schema.Types.ObjectId,
        ref: 'WithdrawalMethod',
        default: null
    },
    address: {
        type: String,
        required: true
    },
    coin: {
        type: String,
        default: ''
    },
    linkedWallet: {
        type: Schema.Types.ObjectId,
        ref: 'WalletLink',
        default: null
    }
}));

module.exports = WithdrawalSchema