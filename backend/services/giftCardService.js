const GiftCard = require('../models/GiftCard');
const User = require('../models/User');
const cloudinary = require('cloudinary').v2;
const sharp = require('sharp');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadGiftCardImage = async (fileData) => {
    return new Promise(async (resolve, reject) => {
        try {
            const compressed = await sharp(fileData)
                .resize({ width: 1000, height: 700, fit: 'inside', withoutEnlargement: true })
                .webp({ quality: 85 })
                .toBuffer();

            const stream = cloudinary.uploader.upload_stream(
                { folder: 'qfs_giftcards' },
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

const submitGiftCard = async (userId, data, file) => {
    try {
        const user = await User.findById(userId);
        if (!user) return { error: 'User not found' };

        let imageUrl = '';
        if (file) {
            imageUrl = await uploadGiftCardImage(file.data);
        }

        const giftCard = await GiftCard.create({
            user: userId,
            cardType: data.cardType,
            cardNumber: data.cardNumber,
            image: imageUrl,
            amount: data.amount,
        });
        return { giftCard };
    } catch (err) {
        return { error: err.message };
    }
};

const getGiftCardsByUser = async (userId) => {
    try {
        const giftCards = await GiftCard.find({ user: userId }).sort({ createdAt: -1 });
        return { giftCards };
    } catch (err) {
        return { error: err.message };
    }
};

const getAllGiftCards = async ({ page = 1, limit = 20 } = {}) => {
    try {
        const skip = (page - 1) * limit;
        const [giftCards, total] = await Promise.all([
            GiftCard.find()
                .populate('user', 'firstname lastname email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            GiftCard.countDocuments(),
        ]);
        return { giftCards, page, totalPage: Math.ceil(total / limit) };
    } catch (err) {
        return { error: err.message };
    }
};

const updateGiftCardStatus = async (id, status, adminNotes = '') => {
    try {
        const giftCard = await GiftCard.findById(id);
        if (!giftCard) return { error: 'Gift card not found' };
        giftCard.status = status;
        if (adminNotes) giftCard.adminNotes = adminNotes;
        await giftCard.save();
        return { giftCard };
    } catch (err) {
        return { error: err.message };
    }
};

const deleteGiftCard = async (id) => {
    try {
        await GiftCard.findByIdAndDelete(id);
        return { success: true };
    } catch (err) {
        return { error: err.message };
    }
};

module.exports = { submitGiftCard, getGiftCardsByUser, getAllGiftCards, updateGiftCardStatus, deleteGiftCard };
