const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const CryptoLockSchema = new Schema({
    userId:           { type: Schema.Types.ObjectId, ref: 'User', required: true },
    coinSymbol:       { type: String, required: true },
    coin:             { type: String, required: true },   // coingecko id
    coinUnits:        { type: Number, required: true },   // units locked
    priceAtLock:      { type: Number, required: true },   // USD price per unit at lock time
    lockedUSD:        { type: Number, required: true },   // USD value at lock time
    lockDuration:     { type: Number, required: true },   // in days
    lockedAt:         { type: Date, default: Date.now },
    unlocksAt:        { type: Date, required: true },
    status:           { type: String, enum: ['locked', 'unlocked', 'broken'], default: 'locked' },
    penaltyRate:      { type: Number, default: 0.30 },    // 30% penalty for early break
    penaltyPaid:      { type: Number, default: 0 },
    unlockedAt:       { type: Date, default: null },
    unlockedValue:    { type: Number, default: 0 },       // actual USD returned on unlock
    reward:           { type: Number, default: 0 },        // admin-added reward in USD
    rewardNote:       { type: String, default: '' },       // reason/note for reward
    rewardAddedAt:    { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('CryptoLock', CryptoLockSchema);
