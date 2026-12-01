const {
  toggleWithdrawalAccess,
  getUserDetails
} = require('../services/userManagementService');

const handleToggleWithdrawal = async (req, res) => {
  try {
    const { id } = req.params;
    const { enabled } = req.body;

    if (typeof enabled !== 'boolean') {
      return res.status(400).json({ error: 'Enabled field must be a boolean' });
    }

    const result = await toggleWithdrawalAccess(id, enabled);

    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const handleGetUserDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await getUserDetails(id);

    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  handleToggleWithdrawal,
  handleGetUserDetails
};