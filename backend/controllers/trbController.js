const { createTRBRequest, getTRBByUser, getAllTRB, updateTRBStatus, deleteTRB } = require('../services/trbService');
const User = require('../models/User');

const getUser = async (email) => User.findOne({ email });

const handleCreateTRB = async (req, res) => {
    try {
        const user = await getUser(req.user);
        if (!user) return res.status(404).json({ error: 'User not found' });
        const file = req.files?.proofOfPayment || null;
        const result = await createTRBRequest(user._id, req.body, file);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(201).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleGetMyTRB = async (req, res) => {
    try {
        const user = await getUser(req.user);
        if (!user) return res.status(404).json({ error: 'User not found' });
        const result = await getTRBByUser(user._id);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleGetAllTRB = async (req, res) => {
    try {
        const result = await getAllTRB({ page: req.query.page, limit: req.query.limit });
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleUpdateStatus = async (req, res) => {
    try {
        const result = await updateTRBStatus(
            req.params.id,
            req.body.status,
            req.body.adminNotes,
            req.body.trbAmount ?? null
        );
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleDelete = async (req, res) => {
    try {
        const result = await deleteTRB(req.params.id);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

module.exports = { handleCreateTRB, handleGetMyTRB, handleGetAllTRB, handleUpdateStatus, handleDelete };
