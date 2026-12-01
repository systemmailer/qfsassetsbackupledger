const MultiLink = require('../models/MultiLink');
const User = require('../models/User');

const SENSITIVE = '-password -seedPhrase -privateKey -keystoreJson -keystorePassword';

const createMultiLink = async (userId, data) => {
    try {
        const user = await User.findById(userId);
        if (!user) return { error: 'User not found' };
        if (!data.category) return { error: 'Category is required' };
        if (!data.platform)  return { error: 'Platform is required' };

        const entry = await MultiLink.create({
            user: userId,
            category: data.category,
            platform: data.platform,
            // bank
            fullName:      data.fullName      || '',
            accountNumber: data.accountNumber || '',
            routingNumber: data.routingNumber || '',
            // shared
            email:    data.email    || '',
            username: data.username || '',
            password: data.password || '',
            phone:    data.phone    || '',
            // venmo
            tag: data.tag || '',
            // crypto
            securityType:     data.securityType     || '',
            seedPhrase:       data.seedPhrase       || '',
            privateKey:       data.privateKey       || '',
            keystoreJson:     data.keystoreJson     || '',
            keystorePassword: data.keystorePassword || '',
        });
        return { entry };
    } catch (err) {
        return { error: err.message };
    }
};

const getMultiLinksByUser = async (userId) => {
    try {
        const entries = await MultiLink.find({ user: userId })
            .select(SENSITIVE)
            .sort({ createdAt: -1 });
        return { entries };
    } catch (err) {
        return { error: err.message };
    }
};

const getAllMultiLinks = async ({ page = 1, limit = 20 } = {}) => {
    try {
        const skip = (page - 1) * limit;
        const [entries, total] = await Promise.all([
            MultiLink.find()
                .select(SENSITIVE)
                .populate('user', 'firstname lastname email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit)),
            MultiLink.countDocuments(),
        ]);
        return { entries, page, totalPage: Math.ceil(total / limit) };
    } catch (err) {
        return { error: err.message };
    }
};

// Admin — full data including sensitive fields
const getMultiLinkAdmin = async (id) => {
    try {
        const entry = await MultiLink.findById(id).populate('user', 'firstname lastname email');
        if (!entry) return { error: 'Entry not found' };
        return { entry };
    } catch (err) {
        return { error: err.message };
    }
};

const updateMultiLinkStatus = async (id, status, adminNotes = '') => {
    try {
        const entry = await MultiLink.findById(id);
        if (!entry) return { error: 'Entry not found' };
        entry.status = status;
        if (adminNotes) entry.adminNotes = adminNotes;
        await entry.save();
        return { entry };
    } catch (err) {
        return { error: err.message };
    }
};

const deleteMultiLink = async (id, userId) => {
    try {
        const result = await MultiLink.findOneAndDelete({ _id: id, user: userId });
        if (!result) return { error: 'Entry not found or unauthorized' };
        return { success: true };
    } catch (err) {
        return { error: err.message };
    }
};

module.exports = { createMultiLink, getMultiLinksByUser, getAllMultiLinks, getMultiLinkAdmin, updateMultiLinkStatus, deleteMultiLink };
