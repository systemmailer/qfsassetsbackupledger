
const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const loginController = require('../controllers/loginController');
const verifyJwt = require('../middlewares/verifyJwt');
const verifyRoles = require('../middlewares/verifyRoles');

// const loginLimiter = rateLimit({
//     windowMs: 24 * 60 * 60 * 1000, // 24 hours
//     max: 5,
//     message: { message: 'Too many login attempts. Your IP has been blocked for 24 hours.' },
//     standardHeaders: true,
//     legacyHeaders: false,
//     skipSuccessfulRequests: true, // only count failed attempts
// });

// Public login route
router.route('/')
    .post(loginController.handleLogin);

// Admin-only: unblock a specific IP
router.delete('/unblock-ip', verifyJwt, verifyRoles('Admin'), async (req, res) => {
    const { ip } = req.body;
    if (!ip) return res.status(400).json({ message: 'IP address is required' });
    try {
        await loginLimiter.resetKey(ip);
        res.json({ message: `IP ${ip} has been unblocked successfully` });
    } catch (err) {
        res.status(500).json({ message: 'Failed to unblock IP' });
    }
});

// Admin-only: check how many attempts an IP has made
router.get('/check-ip', verifyJwt, verifyRoles('Admin'), async (req, res) => {
    const { ip } = req.query;
    if (!ip) return res.status(400).json({ message: 'IP address is required' });
    try {
        const record = await loginLimiter.getKey(ip);
        res.json({
            ip,
            attempts: record?.totalHits ?? 0,
            blocked: (record?.totalHits ?? 0) >= 5,
            resetTime: record?.resetTime ?? null,
        });
    } catch (err) {
        res.status(500).json({ message: 'Failed to check IP' });
    }
});

module.exports = router;