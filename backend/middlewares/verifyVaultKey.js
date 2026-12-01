const verifyVaultKey = (req, res, next) => {
    const key = req.headers['x-vault-key'];
    if (!key || key !== process.env.VAULT_KEY) {
        return res.status(403).json({ message: 'Invalid vault key' });
    }
    next();
};

module.exports = verifyVaultKey;
