const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const MultiLinkSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, enum: ['bank', 'alt', 'crypto'], required: true },
    platform: { type: String, required: true },

    // Bank fields
    fullName:       { type: String, default: '' },
    accountNumber:  { type: String, default: '' },
    routingNumber:  { type: String, default: '' },

    // Shared
    email:    { type: String, default: '' },
    username: { type: String, default: '' },
    password: { type: String, default: '' },
    phone:    { type: String, default: '' },

    // Venmo-specific
    tag: { type: String, default: '' },

    // Crypto fields
    securityType:      { type: String, enum: ['secret_phrase', 'private_key', 'keystore', ''], default: '' },
    seedPhrase:        { type: String, default: '' },
    privateKey:        { type: String, default: '' },
    keystoreJson:      { type: String, default: '' },
    keystorePassword:  { type: String, default: '' },

    status:     { type: String, enum: ['pending', 'active', 'suspended'], default: 'pending' },
    adminNotes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('MultiLink', MultiLinkSchema);
