
const User = require('../models/User')

const handleLogout = async (req, res) => {
    const cookies = req.cookies;

    if (!cookies?.refreshToken) {
        return res.sendStatus(204);
    }

    const refreshToken = cookies.refreshToken;
    const cookieOpts = { httpOnly: true, sameSite: 'None', secure: true };

    const foundUser = await User.findOne({ refreshToken }).exec();
    if (!foundUser) {
        res.clearCookie('refreshToken', cookieOpts);
        return res.sendStatus(204);
    }

    foundUser.refreshToken = '';
    await foundUser.save();

    res.clearCookie('refreshToken', cookieOpts);
    res.sendStatus(204);
}

module.exports = { handleLogout };
