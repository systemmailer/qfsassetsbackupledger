const { requestCard, getCardsByUser, getAllCards, updateCardStatus, deleteCard } = require('../services/cardService');
const User = require('../models/User');

const getUser = async (email) => User.findOne({ email });

const handleRequestCard = async (req, res) => {
    try {
        const user = await getUser(req.user);
        if (!user) return res.status(404).json({ error: 'User not found' });
        const result = await requestCard(user._id, req.body);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(201).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleGetMyCards = async (req, res) => {
    try {
        const user = await getUser(req.user);
        if (!user) return res.status(404).json({ error: 'User not found' });
        const result = await getCardsByUser(user._id);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleGetAllCards = async (req, res) => {
    try {
        const result = await getAllCards({ page: req.query.page, limit: req.query.limit });
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleUpdateStatus = async (req, res) => {
    try {
        const result = await updateCardStatus(req.params.id, req.body.status, req.body.adminNotes);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleDelete = async (req, res) => {
    try {
        const result = await deleteCard(req.params.id);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

module.exports = { handleRequestCard, handleGetMyCards, handleGetAllCards, handleUpdateStatus, handleDelete };
