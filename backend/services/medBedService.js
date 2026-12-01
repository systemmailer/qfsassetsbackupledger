const MedBed = require('../models/MedBed');
const User = require('../models/User');

const createBooking = async (userId, data) => {
    try {
        const user = await User.findById(userId);
        if (!user) return { error: 'User not found' };

        const booking = await MedBed.create({
            user: userId,
            name: data.name,
            email: data.email,
            description: data.description,
        });
        return { booking };
    } catch (err) {
        return { error: err.message };
    }
};

const getBookingsByUser = async (userId) => {
    try {
        const bookings = await MedBed.find({ user: userId }).sort({ createdAt: -1 });
        return { bookings };
    } catch (err) {
        return { error: err.message };
    }
};

const getAllBookings = async ({ page = 1, limit = 20 } = {}) => {
    try {
        const skip = (page - 1) * limit;
        const [bookings, total] = await Promise.all([
            MedBed.find()
                .populate('user', 'firstname lastname email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            MedBed.countDocuments(),
        ]);
        return { bookings, page, totalPage: Math.ceil(total / limit) };
    } catch (err) {
        return { error: err.message };
    }
};

const updateBookingStatus = async (id, status, adminNotes = '') => {
    try {
        const booking = await MedBed.findById(id);
        if (!booking) return { error: 'Booking not found' };
        booking.status = status;
        if (adminNotes) booking.adminNotes = adminNotes;
        await booking.save();
        return { booking };
    } catch (err) {
        return { error: err.message };
    }
};

const deleteBooking = async (id) => {
    try {
        await MedBed.findByIdAndDelete(id);
        return { success: true };
    } catch (err) {
        return { error: err.message };
    }
};

module.exports = { createBooking, getBookingsByUser, getAllBookings, updateBookingStatus, deleteBooking };
