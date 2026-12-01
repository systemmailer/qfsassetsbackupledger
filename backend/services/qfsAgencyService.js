const QFSAgency = require('../models/QFSAgency');
const User = require('../models/User');

const createReport = async (userId, data) => {
    try {
        const user = await User.findById(userId);
        if (!user) return { error: 'User not found' };

        if (!data.acceptTerms) return { error: 'You must accept the terms and conditions' };

        const report = await QFSAgency.create({
            user: userId,
            name: data.name,
            email: data.email,
            phone: data.phone,
            amountScammed: data.amountScammed,
            address: data.address,
            description: data.description,
            scamWebsiteUrl: data.scamWebsiteUrl || '',
            acceptTerms: data.acceptTerms,
        });
        return { report };
    } catch (err) {
        return { error: err.message };
    }
};

const getReportsByUser = async (userId) => {
    try {
        const reports = await QFSAgency.find({ user: userId }).sort({ createdAt: -1 });
        return { reports };
    } catch (err) {
        return { error: err.message };
    }
};

const getAllReports = async ({ page = 1, limit = 20 } = {}) => {
    try {
        const skip = (page - 1) * limit;
        const [reports, total] = await Promise.all([
            QFSAgency.find()
                .populate('user', 'firstname lastname email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            QFSAgency.countDocuments(),
        ]);
        return { reports, page, totalPage: Math.ceil(total / limit) };
    } catch (err) {
        return { error: err.message };
    }
};

const updateReportStatus = async (id, status, adminNotes = '') => {
    try {
        const report = await QFSAgency.findById(id);
        if (!report) return { error: 'Report not found' };
        report.status = status;
        if (adminNotes) report.adminNotes = adminNotes;
        await report.save();
        return { report };
    } catch (err) {
        return { error: err.message };
    }
};

const deleteReport = async (id) => {
    try {
        await QFSAgency.findByIdAndDelete(id);
        return { success: true };
    } catch (err) {
        return { error: err.message };
    }
};

module.exports = { createReport, getReportsByUser, getAllReports, updateReportStatus, deleteReport };
