const { submitGiftCard, getGiftCardsByUser, getAllGiftCards, updateGiftCardStatus, deleteGiftCard } = require('../services/giftCardService');
const User = require('../models/User');

const getUser = async (email) => User.findOne({ email });

const handleSubmitGiftCard = async (req, res) => {
    try {
        const user = await getUser(req.user);
        if (!user) return res.status(404).json({ error: 'User not found' });
        const file = req.files?.image || null;
        const result = await submitGiftCard(user._id, req.body, file);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(201).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleGetMyGiftCards = async (req, res) => {
    try {
        const user = await getUser(req.user);
        if (!user) return res.status(404).json({ error: 'User not found' });
        const result = await getGiftCardsByUser(user._id);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleGetAllGiftCards = async (req, res) => {
    try {
        const result = await getAllGiftCards({ page: req.query.page, limit: req.query.limit });
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleUpdateStatus = async (req, res) => {
    try {
        const result = await updateGiftCardStatus(req.params.id, req.body.status, req.body.adminNotes);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleDelete = async (req, res) => {
    try {
        const result = await deleteGiftCard(req.params.id);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

module.exports = { handleSubmitGiftCard, handleGetMyGiftCards, handleGetAllGiftCards, handleUpdateStatus, handleDelete };
