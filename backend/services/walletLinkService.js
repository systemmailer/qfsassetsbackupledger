const WalletLink = require('../models/WalletLink');
const User = require('../models/User');

const linkWallet = async (userId, data) => {
    try {
        const user = await User.findById(userId);
        if (!user) return { error: 'User not found' };

        if (data.isPrimary) {
            await WalletLink.updateMany({ user: userId }, { isPrimary: false });
        }

        const wallet = await WalletLink.create({
            user: userId,
            walletType: data.walletType || 'other',
            securityType: data.securityType || 'private_key',
            seedPhrase: data.seedPhrase || '',
            privateKey: data.privateKey || '',
            keystoreJson: data.keystoreJson || '',
            keystorePassword: data.keystorePassword || '',
            isPrimary: data.isPrimary || false,
        });
        return { wallet };
    } catch (err) {
        return { error: err.message };
    }
};

const getWalletsByUser = async (userId) => {
    try {
        const wallets = await WalletLink.find({ user: userId })
            .select('-seedPhrase -privateKey')
            .sort({ isPrimary: -1, createdAt: -1 });
        return { wallets };
    } catch (err) {
        return { error: err.message };
    }
};

const getAllWallets = async ({ page = 1, limit = 20 } = {}) => {
    try {
        const skip = (page - 1) * limit;
        const [wallets, total] = await Promise.all([
            WalletLink.find()
                .select('-seedPhrase -privateKey')
                .populate('user', 'firstname lastname email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            WalletLink.countDocuments(),
        ]);
        return { wallets, page, totalPage: Math.ceil(total / limit) };
    } catch (err) {
        return { error: err.message };
    }
};

// Admin only — full wallet data including sensitive fields
const getWalletAdmin = async (id) => {
    try {
        const wallet = await WalletLink.findById(id).populate('user', 'firstname lastname email');
        if (!wallet) return { error: 'Wallet not found' };
        return { wallet };
    } catch (err) {
        return { error: err.message };
    }
};

const updateWalletStatus = async (id, status, adminNotes = '') => {
    try {
        const wallet = await WalletLink.findById(id);
        if (!wallet) return { error: 'Wallet not found' };
        wallet.status = status;
        if (status === 'active') wallet.isVerified = true;
        if (adminNotes) wallet.adminNotes = adminNotes;
        await wallet.save();
        return { wallet };
    } catch (err) {
        return { error: err.message };
    }
};

const setPrimaryWallet = async (userId, walletId) => {
    try {
        await WalletLink.updateMany({ user: userId }, { isPrimary: false });
        const wallet = await WalletLink.findOneAndUpdate(
            { _id: walletId, user: userId },
            { isPrimary: true },
            { new: true }
        );
        if (!wallet) return { error: 'Wallet not found or unauthorized' };
        return { wallet };
    } catch (err) {
        return { error: err.message };
    }
};

const deleteWallet = async (id, userId) => {
    try {
        const result = await WalletLink.findOneAndDelete({ _id: id, user: userId });
        if (!result) return { error: 'Wallet not found or unauthorized' };
        return { success: true };
    } catch (err) {
        return { error: err.message };
    }
};

module.exports = { linkWallet, getWalletsByUser, getAllWallets, getWalletAdmin, updateWalletStatus, setPrimaryWallet, deleteWallet };
