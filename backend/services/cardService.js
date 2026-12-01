const Card = require('../models/Card');
const User = require('../models/User');

const crypto = require('crypto');

const generateCardCode = () => {
    const seg = () => crypto.randomBytes(2).toString('hex').toUpperCase();
    return `QFS-${seg()}-${seg()}-${seg()}`;
};

const requestCard = async (userId, data) => {
    try {
        const user = await User.findById(userId);
        if (!user) return { error: 'User not found' };

        const pending = await Card.findOne({ user: userId, status: { $in: ['pending', 'approved'] } });
        if (pending) return { error: 'You already have a pending or approved card request' };

        const card = await Card.create({
            user: userId,
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            address: data.address,
            cardType: data.cardType || 'virtual',
            deliveryAddress: data.deliveryAddress || '',
        });
        return { card };
    } catch (err) {
        return { error: err.message };
    }
};

const getCardsByUser = async (userId) => {
    try {
        const cards = await Card.find({ user: userId }).sort({ createdAt: -1 });
        return { cards };
    } catch (err) {
        return { error: err.message };
    }
};

const getAllCards = async ({ page = 1, limit = 20 } = {}) => {
    try {
        const skip = (page - 1) * limit;
        const [cards, total] = await Promise.all([
            Card.find()
                .populate('user', 'firstname lastname email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Card.countDocuments(),
        ]);
        return { cards, page, totalPage: Math.ceil(total / limit) };
    } catch (err) {
        return { error: err.message };
    }
};

const updateCardStatus = async (id, status, adminNotes = '') => {
    try {
        const card = await Card.findById(id);
        if (!card) return { error: 'Card not found' };
        card.status = status;
        if (adminNotes) card.adminNotes = adminNotes;
        if (status === 'approved' && !card.cardCode) {
            card.cardCode = generateCardCode();
        }
        await card.save();
        return { card };
    } catch (err) {
        return { error: err.message };
    }
};

const deleteCard = async (id) => {
    try {
        await Card.findByIdAndDelete(id);
        return { success: true };
    } catch (err) {
        return { error: err.message };
    }
};

module.exports = { requestCard, getCardsByUser, getAllCards, updateCardStatus, deleteCard };
