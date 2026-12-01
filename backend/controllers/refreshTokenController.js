
const User = require('../models/User')
const Client = require('../models/Client')
const jwt = require('jsonwebtoken')

const handleRefresh = async (req, res) => {
    const cookies = req.cookies;
    if (!cookies?.refreshToken) return res.sendStatus(401);

    const refreshToken = cookies.refreshToken;
    const cookieOpts = { httpOnly: true, sameSite: 'None', secure: true };

    const foundUser = await Client.findOne({ refreshToken }).exec() || await User.findOne({ refreshToken }).exec();
    if (!foundUser) {
        res.clearCookie('refreshToken', cookieOpts);
        return res.sendStatus(403);
    }

    jwt.verify(refreshToken, process.env.REFRESH_TOKEN, async (err, decoded) => {
        if (err || foundUser.email !== decoded.email) {
            // Possible token reuse — clear stored token as precaution
            foundUser.refreshToken = '';
            await foundUser.save();
            res.clearCookie('refreshToken', cookieOpts);
            return res.sendStatus(403);
        }

        const roles = foundUser.type;

        const accessToken = jwt.sign(
            { UserInfo: { id: foundUser._id, email: foundUser.email, roles } },
            process.env.ACCESS_TOKEN,
            { expiresIn: '15m' }
        );

        // Rotate refresh token
        const newRefreshToken = jwt.sign(
            { id: foundUser._id, email: foundUser.email },
            process.env.REFRESH_TOKEN,
            { expiresIn: '5d' }
        );

        foundUser.refreshToken = newRefreshToken;
        await foundUser.save();

        res.cookie('refreshToken', newRefreshToken, { ...cookieOpts, maxAge: 5 * 24 * 60 * 60 * 1000 });
        res.json({ accessToken, user: foundUser, roles });
    });
}

module.exports = { handleRefresh };
