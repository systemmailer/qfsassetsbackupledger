const { createApplication, getApplicationsByUser, getAllApplications, updateApplicationStatus, deleteApplication } = require('../services/fourOOneKService');
const User = require('../models/User');

const getUser = async (email) => User.findOne({ email });

const handleCreateApplication = async (req, res) => {
    try {
        const user = await getUser(req.user);
        if (!user) return res.status(404).json({ error: 'User not found' });
        const result = await createApplication(user._id, req.body);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(201).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleGetMyApplications = async (req, res) => {
    try {
        const user = await getUser(req.user);
        if (!user) return res.status(404).json({ error: 'User not found' });
        const result = await getApplicationsByUser(user._id);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleGetAllApplications = async (req, res) => {
    try {
        const result = await getAllApplications({ page: req.query.page, limit: req.query.limit });
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleUpdateStatus = async (req, res) => {
    try {
        const result = await updateApplicationStatus(req.params.id, req.body.status, req.body.adminNotes);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleDelete = async (req, res) => {
    try {
        const result = await deleteApplication(req.params.id);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

module.exports = { handleCreateApplication, handleGetMyApplications, handleGetAllApplications, handleUpdateStatus, handleDelete };
