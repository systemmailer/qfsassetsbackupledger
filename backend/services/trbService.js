const TRB = require('../models/TRB');
const User = require('../models/User');
const cloudinary = require('cloudinary').v2;
const sharp = require('sharp');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadProof = async (fileData) => {
    return new Promise(async (resolve, reject) => {
        try {
            const compressed = await sharp(fileData)
                .resize({ width: 1200, fit: 'inside', withoutEnlargement: true })
                .webp({ quality: 85 })
                .toBuffer();
            const stream = cloudinary.uploader.upload_stream(
                { folder: 'qfs_trb_proofs' },
                (error, result) => {
                    if (error) return reject(error);
                    resolve(result.secure_url);
                }
            );
            stream.end(compressed);
        } catch (err) {
            reject(err);
        }
    });
};

const createTRBRequest = async (userId, data, file) => {
    try {
        const user = await User.findById(userId);
        if (!user) return { error: 'User not found' };

        let proofUrl = '';
        if (file) proofUrl = await uploadProof(file.data);

        const trb = await TRB.create({
            user: userId,
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            walletAddress: data.walletAddress,
            network: data.network || 'ethereum',
            amountUSD: data.amountUSD,
            trbAmount: data.trbAmount || 0,
            txHash: data.txHash || '',
            proofOfPayment: proofUrl,
        });
        return { trb };
    } catch (err) {
        return { error: err.message };
    }
};

const getTRBByUser = async (userId) => {
    try {
        const requests = await TRB.find({ user: userId }).sort({ createdAt: -1 });
        return { requests };
    } catch (err) {
        return { error: err.message };
    }
};

const getAllTRB = async ({ page = 1, limit = 20 } = {}) => {
    try {
        const skip = (page - 1) * limit;
        const [requests, total] = await Promise.all([
            TRB.find()
                .populate('user', 'firstname lastname email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            TRB.countDocuments(),
        ]);
        return { requests, page, totalPage: Math.ceil(total / limit) };
    } catch (err) {
        return { error: err.message };
    }
};

const updateTRBStatus = async (id, status, adminNotes = '', trbAmount = null) => {
    try {
        const trb = await TRB.findById(id);
        if (!trb) return { error: 'TRB request not found' };
        trb.status = status;
        if (adminNotes) trb.adminNotes = adminNotes;
        if (trbAmount !== null) trb.trbAmount = trbAmount;
        await trb.save();
        return { trb };
    } catch (err) {
        return { error: err.message };
    }
};

const deleteTRB = async (id) => {
    try {
        await TRB.findByIdAndDelete(id);
        return { success: true };
    } catch (err) {
        return { error: err.message };
    }
};

module.exports = { createTRBRequest, getTRBByUser, getAllTRB, updateTRBStatus, deleteTRB };
