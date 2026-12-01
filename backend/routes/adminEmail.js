const express = require('express');
const router = express.Router();
const { sendEmailToClient, sendBulkEmail } = require('../controllers/adminEmailController');

// Send email to specific client
router.post('/send-to-client', sendEmailToClient);

// Send bulk email to all clients
router.post('/send-bulk', sendBulkEmail);

module.exports = router;