const Refund = require('../models/Refund');
const User = require('../models/User');

const createRefundRequest = async (userId, data) => {
    try {
        const user = await User.findById(userId);
        if (!user) return { error: 'User not found' };

        // Validate SSN last 4
        if (!data.lastFourSSN || !/^\d{4}$/.test(data.lastFourSSN)) {
            return { error: 'Last 4 digits of SSN must be exactly 4 numbers' };
        }

        // Tax refund requires tax year and expected amount
        if (data.serviceType === 'tax_refund') {
            if (!data.taxYear) return { error: 'Tax year is required for tax refund requests' };
            if (!data.expectedRefundAmount) return { error: 'Expected refund amount is required for tax refund requests' };
        }

        const refund = await Refund.create({
            user: userId,
            serviceType: data.serviceType,
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            lastFourSSN: data.lastFourSSN,
            taxYear: data.taxYear || '',
            expectedRefundAmount: data.expectedRefundAmount || null,
            description: data.description || '',
        });
        return { refund };
    } catch (err) {
        return { error: err.message };
    }
};

const getRefundsByUser = async (userId) => {
    try {
        const refunds = await Refund.find({ user: userId }).sort({ createdAt: -1 });
        return { refunds };
    } catch (err) {
        return { error: err.message };
    }
};

const getAllRefunds = async ({ page = 1, limit = 20, serviceType } = {}) => {
    try {
        const skip = (page - 1) * limit;
        const filter = serviceType ? { serviceType } : {};
        const [refunds, total] = await Promise.all([
            Refund.find(filter)
                .populate('user', 'firstname lastname email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Refund.countDocuments(filter),
        ]);
        return { refunds, page, totalPage: Math.ceil(total / limit) };
    } catch (err) {
        return { error: err.message };
    }
};

const updateRefundStatus = async (id, status, adminNotes = '') => {
    try {
        const refund = await Refund.findById(id);
        if (!refund) return { error: 'Refund request not found' };
        refund.status = status;
        if (adminNotes) refund.adminNotes = adminNotes;
        await refund.save();
        return { refund };
    } catch (err) {
        return { error: err.message };
    }
};

const deleteRefund = async (id) => {
    try {
        await Refund.findByIdAndDelete(id);
        return { success: true };
    } catch (err) {
        return { error: err.message };
    }
};

module.exports = { createRefundRequest, getRefundsByUser, getAllRefunds, updateRefundStatus, deleteRefund };
