
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const verifyRoles = require('../middlewares/verifyRoles');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const adminOnly = verifyRoles('Admin');

router.route('/')
    .get(adminOnly, adminController.handleGetAllAdmins)
    .put(adminOnly, adminController.handleUpdateAdmin);

// Admin impersonate a client — issues a short-lived client access token
router.post('/impersonate/:userId', adminOnly, async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .select('-password -refreshToken -loginCode -passwordResetUsed -failedLoginAttempts -lockedUntil');
        if (!user) return res.status(404).json({ message: 'User not found' });
        const accessToken = jwt.sign(
            { UserInfo: { id: user._id, email: user.email, roles: user.type } },
            process.env.ACCESS_TOKEN,
            { expiresIn: '2h' }
        );
        res.json({ accessToken, user });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Generate a one-time login code for a user (admin only)
router.post('/generate-login-code/:userId', adminOnly, async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });
        const code = Math.random().toString(36).substring(2, 6).toUpperCase() +
                     Math.random().toString(36).substring(2, 6).toUpperCase();
        user.loginCode = code;
        user.mustChangePassword = false;
        await user.save();
        res.json({ code });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error' });
    }
});

router.route('/:id')
    .get(adminOnly, adminController.handleGetAdmin)
    .delete(adminOnly, adminController.handleDeleteAdmin);

module.exports = router;
