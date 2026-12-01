const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const KYCSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    level: {
        type: Number,
        enum: [1, 2, 3],
        default: 1
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    // Level 1 - Basic Info
    personalInfo: {
        firstName: String,
        lastName: String,
        dateOfBirth: Date,
        phoneNumber: String,
        address: {
            street: String,
            city: String,
            state: String,
            country: String,
            zipCode: String
        }
    },
    // Level 2 - Identity Verification
    identityVerification: {
        documentType: {
            type: String,
            enum: ['passport', 'nationalId', 'drivingLicense']
        },
        documentNumber: String,
        frontImage: String,
        backImage: String,
        selfieImage: String
    },
    // Level 3 - Address Verification
    addressVerification: {
        documentType: {
            type: String,
            enum: ['utilityBill', 'bankStatement', 'governmentLetter']
        },
        documentImage: String
    },
    adminNotes: String,
    submittedAt: {
        type: Date,
        default: Date.now
    },
    reviewedAt: Date,
    reviewedBy: {
        type: Schema.Types.ObjectId,
        ref: "User"
    }
}, {timestamps: true});

module.exports = mongoose.model('KYC', KYCSchema);