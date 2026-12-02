const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { Resend } = require('resend');
const { createNewClient } = require('../services/clientService');
const { createAdmin } = require('../services/adminService');
const { userExists } = require('../services/userService');
const User = require('../models/User');

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.EMAIL_FROM || 'QFS Assets Backup Ledger <support@qfsassetsbackupledger.com>';

// ── Rate limiters ─────────────────────────────────────────────────────────────
const otpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: { message: 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});

const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 10,
    message: { message: 'Too many registration attempts, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});

// ── Helpers ───────────────────────────────────────────────────────────────────
const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

const sendVerificationEmail = async (to, subject, code) => {
    const isNew = subject.includes('New');
    const { error } = await resend.emails.send({
        from: FROM,
        to,
        subject: `${subject} - QFS Assets Backup Ledger`,
        html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
                <div style="background:linear-gradient(135deg,#10b981 0%,#059669 100%);padding:30px;text-align:center">
                    <h1 style="color:white;margin:0">${isNew ? 'New Verification Code' : 'Email Verification'}</h1>
                </div>
                <div style="padding:30px;background:#f8f9fa">
                    ${!isNew ? '<h2 style="color:#333">Welcome to QFS Assets Backup Ledger!</h2><p style="color:#666;font-size:16px">Please verify your email address to complete your registration.</p>' : '<p style="color:#666;font-size:16px">Here\'s your new verification code:</p>'}
                    <div style="background:white;padding:20px;border-radius:8px;text-align:center;margin:20px 0">
                        ${!isNew ? '<h3 style="color:#333;margin:0 0 10px 0">Your Verification Code:</h3>' : ''}
                        <div style="font-size:32px;font-weight:bold;color:#10b981;letter-spacing:5px">${code}</div>
                    </div>
                    <p style="color:#666">This code will expire in 10 minutes.</p>
                    <p style="color:#666">If you didn't request this, please ignore this email.</p>
                </div>
            </div>
        `,
    });
    if (error) throw new Error(error.message);
};

// ── Routes ────────────────────────────────────────────────────────────────────
router.post('/send-verification', otpLimiter, async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const code = generateCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Persist OTP to DB on the user record if it exists, otherwise use a temp approach
    // For pre-registration flow the user doesn't exist yet — store on a pending record
    await User.findOneAndUpdate(
        { email },
        { otpCode: code, otpExpiresAt: expiresAt },
        { upsert: false } // only update if user exists; pre-reg handled by in-memory fallback below
    );

    // Fallback in-memory for pre-registration (user not yet created)
    req.app.locals.otpStore = req.app.locals.otpStore || {};
    req.app.locals.otpStore[email] = { code, expiresAt };

    try {
        await sendVerificationEmail(email, 'Verify Your Email', code);
        res.json({ success: true, message: 'Verification code sent' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to send verification email' });
    }
});

router.post('/verify-email', otpLimiter, (req, res) => {
    const { email, code } = req.body;
    if (!email || !code) return res.status(400).json({ message: 'Email and code are required' });

    const store = req.app.locals.otpStore || {};
    const stored = store[email];
    if (!stored) return res.status(400).json({ message: 'No verification code found' });
    if (new Date() > stored.expiresAt) {
        delete store[email];
        return res.status(400).json({ message: 'Verification code expired' });
    }
    if (stored.code !== code) return res.status(400).json({ message: 'Invalid verification code' });

    delete store[email];
    res.json({ success: true, message: 'Email verified successfully' });
});

router.post('/resend-verification', otpLimiter, async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const code = generateCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await User.findOneAndUpdate({ email }, { otpCode: code, otpExpiresAt: expiresAt }, { upsert: false });

    req.app.locals.otpStore = req.app.locals.otpStore || {};
    req.app.locals.otpStore[email] = { code, expiresAt };

    try {
        await sendVerificationEmail(email, 'New Verification Code', code);
        res.json({ success: true, message: 'New verification code sent' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to resend verification code' });
    }
});

router.post('/register', registerLimiter, async (req, res) => {
    const { firstname, lastname, username, email, password } = req.body;
    if (!firstname || !lastname || !username || !email || !password)
        return res.status(400).json({ message: 'Missing required fields' });
    const duplicate = await userExists(email);
    if (duplicate) return res.status(409).json({ message: 'An account with this email already exists' });
    const result = await createNewClient({ ...req.body, isVerified: false });
    if (result.error) return res.status(500).json({ message: result.error });
    res.status(201).json(result);
});

router.post('/admin/register', registerLimiter, async (req, res) => {
    const { firstname, lastname, username, email, phone, password } = req.body;
    if (!firstname || !lastname || !username || !email || !phone || !password)
        return res.status(400).json({ message: 'Missing required fields' });
    const duplicate = await userExists(email);
    if (duplicate) return res.status(409).json({ message: 'Admin already exists' });
    const result = await createAdmin(req.body);
    if (result.error) return res.status(500).json({ message: result.error });
    res.status(201).json(result);
});

module.exports = router;
