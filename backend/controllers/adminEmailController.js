const User = require('../models/User');
const { sendEmail, sendInAppNotification } = require('../services/notificationService');

// Send email to specific client
const sendEmailToClient = async (req, res) => {
  try {
    const { clientId, subject, message, sendInApp = true } = req.body;

    if (!clientId || !subject || !message) {
      return res.status(400).json({ error: 'Client ID, subject, and message are required' });
    }

    const client = await User.findById(clientId);
    if (!client || client.type !== 'Client') {
      return res.status(404).json({ error: 'Client not found' });
    }

    // Send email
    const emailResult = await sendEmail(client.email, subject, `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Message from Qfsweb3assetsbackup</h2>
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          ${message.replace(/\n/g, '<br>')}
        </div>
        <p style="color: #64748b; font-size: 14px;">
          This message was sent by support@qfsweb3assetsbackup.com
        </p>
      </div>
    `);

    // Send in-app notification if requested
    let inAppResult = null;
    if (sendInApp) {
      inAppResult = await sendInAppNotification(
        clientId,
        subject,
        message,
        'info'
      );
    }

    res.json({
      success: true,
      message: 'Email sent successfully',
      results: { email: emailResult, inApp: inAppResult }
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Send bulk email to all clients
const sendBulkEmail = async (req, res) => {
  try {
    const { subject, message, sendInApp = true, kycLevelFilter } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ error: 'Subject and message are required' });
    }

    // Build filter
    let filter = { type: 'Client' };
    if (kycLevelFilter !== undefined) {
      filter.kycLevel = kycLevelFilter;
    }

    const clients = await User.find(filter);
    
    if (clients.length === 0) {
      return res.status(404).json({ error: 'No clients found matching criteria' });
    }

    const results = [];
    const emailTemplate = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Message from Qfsweb3assetsbackup</h2>
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          ${message.replace(/\n/g, '<br>')}
        </div>
        <p style="color: #64748b; font-size: 14px;">
          This message was sent by support@qfsweb3assetsbackup.com
        </p>
      </div>
    `;

    for (const client of clients) {
      try {
        // Send email
        const emailResult = await sendEmail(client.email, subject, emailTemplate);
        
        // Send in-app notification if requested
        let inAppResult = null;
        if (sendInApp) {
          inAppResult = await sendInAppNotification(
            client._id,
            subject,
            message,
            'info'
          );
        }

        results.push({
          clientId: client._id,
          email: client.email,
          success: true,
          results: { email: emailResult, inApp: inAppResult }
        });
      } catch (error) {
        results.push({
          clientId: client._id,
          email: client.email,
          success: false,
          error: error.message
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    
    res.json({
      success: true,
      message: `Bulk email sent to ${successCount}/${clients.length} clients`,
      results
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  sendEmailToClient,
  sendBulkEmail
};