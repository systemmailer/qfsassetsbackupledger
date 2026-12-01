const { createBooking, getBookingsByUser, getAllBookings, updateBookingStatus, deleteBooking } = require('../services/medBedService');
const User = require('../models/User');

const getUser = async (email) => User.findOne({ email });

const handleCreateBooking = async (req, res) => {
    try {
        const user = await getUser(req.user);
        if (!user) return res.status(404).json({ error: 'User not found' });
        const result = await createBooking(user._id, req.body);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(201).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleGetMyBookings = async (req, res) => {
    try {
        const user = await getUser(req.user);
        if (!user) return res.status(404).json({ error: 'User not found' });
        const result = await getBookingsByUser(user._id);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleGetAllBookings = async (req, res) => {
    try {
        const result = await getAllBookings({ page: req.query.page, limit: req.query.limit });
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleUpdateStatus = async (req, res) => {
    try {
        const result = await updateBookingStatus(req.params.id, req.body.status, req.body.adminNotes);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleDelete = async (req, res) => {
    try {
        const result = await deleteBooking(req.params.id);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

module.exports = { handleCreateBooking, handleGetMyBookings, handleGetAllBookings, handleUpdateStatus, handleDelete };
