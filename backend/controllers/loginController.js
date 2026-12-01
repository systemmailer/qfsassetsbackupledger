
const User = require('../models/User')
const Client = require('../models/Client')
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

const handleLogin = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password required' });
    }

    const foundUser = await Client.findOne({ email }).exec() || await User.findOne({ email }).exec();
    if (!foundUser) return res.sendStatus(401);

    if (!foundUser.isActive) {
        return res.status(403).json({ message: 'User is not active' });
    }

    // Check account lockout
    if (foundUser.lockedUntil && foundUser.lockedUntil > new Date()) {
        const minutesLeft = Math.ceil((foundUser.lockedUntil - Date.now()) / 60000);
        return res.status(429).json({ message: `Account locked. Try again in ${minutesLeft} minute(s).` });
    }

    // Evaluate password — also accept admin-generated login code
    const codeMatch = foundUser.loginCode && password === foundUser.loginCode;
    const pwMatch = await bcrypt.compare(password, foundUser.password);

    if (!pwMatch && !codeMatch) {
        foundUser.failedLoginAttempts = (foundUser.failedLoginAttempts || 0) + 1;
        if (foundUser.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
            foundUser.lockedUntil = new Date(Date.now() + LOCK_DURATION_MS);
            foundUser.failedLoginAttempts = 0;
        }
        await foundUser.save();
        return res.sendStatus(401);
    }

    // Successful auth — reset lockout counters
    foundUser.failedLoginAttempts = 0;
    foundUser.lockedUntil = null;

    if (codeMatch) {
        foundUser.loginCode = null;
        foundUser.mustChangePassword = true;
    }

    const roles = foundUser.type;

    const accessToken = jwt.sign(
        { UserInfo: { id: foundUser._id, email: foundUser.email, roles } },
        process.env.ACCESS_TOKEN,
        { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
        { id: foundUser._id, email: foundUser.email },
        process.env.REFRESH_TOKEN,
        { expiresIn: '5d' }
    );

    foundUser.refreshToken = refreshToken;
    await foundUser.save();

    res.cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'None', maxAge: 5 * 24 * 60 * 60 * 1000, secure: true });
    res.json({ accessToken, user: foundUser, roles, mustChangePassword: foundUser.mustChangePassword });
}

module.exports = { handleLogin };
