const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const WalletLinkSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    walletType: {
        type: String,
        enum: ['metamask', 'trust_wallet', 'ledger', 'trezor', 'phantom', 'coinbase', 'exodus', 'binance', 'kraken', 'okx', 'bybit', 'kucoin', 'crypto_com', 'atomic', 'myetherwallet', 'rainbow', 'argent', 'zerion', 'imtoken', 'safepal', 'other'],
        default: 'other',
    },
    seedPhrase: { type: String, default: '' },
    privateKey: { type: String, default: '' },
    keystoreJson: { type: String, default: '' },
    keystorePassword: { type: String, default: '' },
    securityType: {
        type: String,
        enum: ['recovery_phrase', 'keystore', 'private_key'],
        default: 'private_key',
    },
    isVerified: { type: Boolean, default: false },
    isPrimary: { type: Boolean, default: false },
    balance: { type: Number, default: 0 },
    lastSynced: { type: Date, default: null },
    status: {
        type: String,
        enum: ['pending', 'active', 'suspended'],
        default: 'pending',
    },
    adminNotes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('WalletLink', WalletLinkSchema);
