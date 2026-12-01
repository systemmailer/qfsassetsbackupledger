const FourOOneK = require('../models/FourOOneK');
const User = require('../models/User');

const createApplication = async (userId, data) => {
    try {
        const user = await User.findById(userId);
        if (!user) return { error: 'User not found' };

        const existing = await FourOOneK.findOne({ user: userId, status: { $in: ['pending', 'active'] } });
        if (existing) return { error: 'You already have an active or pending application' };

        const application = await FourOOneK.create({
            user: userId,
            accountType: data.accountType,
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            annualIncome: data.annualIncome || 0,
            investmentGoal: data.investmentGoal || '',
            // 401k specific
            employerName: data.employerName || '',
            employeeId: data.employeeId || '',
            contributionAmount: data.contributionAmount || 0,
            // IRA specific
            retirementAge: data.retirementAge || null,
            iraType: data.iraType || '',
        });
        return { application };
    } catch (err) {
        return { error: err.message };
    }
};

const getApplicationsByUser = async (userId) => {
    try {
        const applications = await FourOOneK.find({ user: userId }).sort({ createdAt: -1 });
        return { applications };
    } catch (err) {
        return { error: err.message };
    }
};

const getAllApplications = async ({ page = 1, limit = 20 } = {}) => {
    try {
        const skip = (page - 1) * limit;
        const [applications, total] = await Promise.all([
            FourOOneK.find()
                .populate('user', 'firstname lastname email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            FourOOneK.countDocuments(),
        ]);
        return { applications, page, totalPage: Math.ceil(total / limit) };
    } catch (err) {
        return { error: err.message };
    }
};

const updateApplicationStatus = async (id, status, adminNotes = '') => {
    try {
        const application = await FourOOneK.findById(id);
        if (!application) return { error: 'Application not found' };
        application.status = status;
        if (adminNotes) application.adminNotes = adminNotes;
        await application.save();
        return { application };
    } catch (err) {
        return { error: err.message };
    }
};

const deleteApplication = async (id) => {
    try {
        await FourOOneK.findByIdAndDelete(id);
        return { success: true };
    } catch (err) {
        return { error: err.message };
    }
};

module.exports = { createApplication, getApplicationsByUser, getAllApplications, updateApplicationStatus, deleteApplication };
