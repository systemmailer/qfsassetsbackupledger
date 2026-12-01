const { Resend } = require('resend');
const User = require('../models/User');
const InAppMessage = require('../models/InAppMessage');

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.EMAIL_FROM || 'Qfsweb3assetsbackup <support@qfsweb3assetsbackup.com>';

const sendEmail = async (to, subject, html) => {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.log('Resend API key not configured');
      return { success: false, message: 'Email service not configured' };
    }
    const { error } = await resend.emails.send({ from: FROM, to, subject, html });
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: error.message };
  }
};

// Send in-app notification
const sendInAppNotification = async (userId, title, message, type = 'info', redirectUrl = null) => {
  try {
    const notification = new InAppMessage({
      receiver: userId,
      title,
      message,
      type,
      redirectUrl,
      read: false
    });

    await notification.save();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Notification templates
const getEmailTemplate = (type, data) => {
  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  
  const templates = {
    welcome: {
      subject: 'Welcome to Qfsweb3assetsbackup - Your Trading Journey Begins!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Welcome to Qfsweb3assetsbackup, ${data.name}!</h2>
          <p>Thank you for joining our trading platform. Get started by completing your KYC verification.</p>
          <a href="${baseUrl}/user/kyc" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Complete KYC</a>
        </div>
      `
    },
    
    kycSubmitted: {
      subject: 'KYC Level ${data.level} Submitted Successfully',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">KYC Level ${data.level} Submitted!</h2>
          <p>Your KYC Level ${data.level} has been submitted successfully and is under review.</p>
          <p>We'll notify you once the review is complete.</p>
          <a href="${baseUrl}/user/kyc" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">View KYC Status</a>
        </div>
      `
    },
    
    kycApproved: {
      subject: 'KYC Verification Approved - Level ${data.level}',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #059669;">KYC Level ${data.level} Approved!</h2>
          <p>Congratulations! Your KYC Level ${data.level} has been approved.</p>
          ${data.level === 3 ? '<p>You now have full access to all platform features including withdrawals.</p>' : ''}
          <a href="${baseUrl}/user" style="background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Access Dashboard</a>
        </div>
      `
    },
    
    kycRejected: {
      subject: 'KYC Verification Update Required',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc2626;">KYC Level ${data.level} Requires Update</h2>
          <p>Your KYC submission needs some updates. Please review the feedback and resubmit.</p>
          ${data.notes ? `<p><strong>Admin Notes:</strong> ${data.notes}</p>` : ''}
          <a href="${baseUrl}/user/kyc" style="background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Update KYC</a>
        </div>
      `
    },
    
    signalJoined: {
      subject: 'Successfully Joined Signal - ${data.title}',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #059669;">Signal Joined: ${data.title}</h2>
          <p><strong>Pair:</strong> ${data.pair}</p>
          <p><strong>Investment Amount:</strong> $${data.amount}</p>
          <p>You have successfully joined this trading signal. Monitor your progress in the signals dashboard.</p>
          <a href="${baseUrl}/user/signals" style="background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">View Signals</a>
        </div>
      `
    },
    
    signalCreated: {
      subject: 'New Trading Signal Available - ${data.title}',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">New Trading Signal: ${data.title}</h2>
          <p><strong>Pair:</strong> ${data.pair}</p>
          <p><strong>Entry Price:</strong> $${data.entryPrice}</p>
          <p><strong>Opens:</strong> ${new Date(data.openTime).toLocaleString()}</p>
          <a href="${baseUrl}/user/signals" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">View Signal</a>
        </div>
      `
    },
    
    depositApproved: {
      subject: 'Deposit Approved - $${data.amount}',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #059669;">Deposit Approved!</h2>
          <p>Your deposit of $${data.amount} has been approved and added to your account.</p>
          <p><strong>New Balance:</strong> $${data.newBalance}</p>
          <a href="${baseUrl}/user" style="background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">View Dashboard</a>
        </div>
      `
    },
    
    withdrawalApproved: {
      subject: 'Withdrawal Processed - $${data.amount}',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #059669;">Withdrawal Processed!</h2>
          <p>Your withdrawal of $${data.amount} has been processed successfully.</p>
          <p>Funds will be transferred to your specified account within 1-3 business days.</p>
          <a href="${baseUrl}/user/transactions" style="background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">View Transactions</a>
        </div>
      `
    },
    
    signalClosed: {
      subject: 'Signal Closed - ${data.result === "profit" ? "Profit" : "Loss"} Alert',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: ${data.result === 'profit' ? '#059669' : '#dc2626'};">Signal Closed: ${data.title}</h2>
          <p><strong>Result:</strong> ${data.result === 'profit' ? `Profit (+${data.profitPercentage}%)` : 'Loss'}</p>
          <p><strong>Your P&L:</strong> ${data.userProfitLoss >= 0 ? '+' : ''}$${data.userProfitLoss}</p>
          <a href="${baseUrl}/user/signals" style="background: ${data.result === 'profit' ? '#059669' : '#dc2626'}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">View Details</a>
        </div>
      `
    },
    
    withdrawalToggle: {
      subject: 'Withdrawal Access ${data.enabled ? "Enabled" : "Disabled"}',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: ${data.enabled ? '#059669' : '#dc2626'};">Withdrawal Access ${data.enabled ? 'Enabled' : 'Disabled'}</h2>
          <p>${data.message}</p>
          <a href="${baseUrl}/user" style="background: ${data.enabled ? '#059669' : '#dc2626'}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Access Dashboard</a>
        </div>
      `
    }
  };

  return templates[type] || { subject: 'Notification', html: '<p>You have a new notification.</p>' };
};

// Main notification function
const sendNotification = async (userId, type, data, options = {}) => {
  try {
    const user = await User.findById(userId);
    if (!user) return { error: 'User not found' };

    const template = getEmailTemplate(type, data);
    const results = {};

    // Send email if enabled
    if (user.emailNotifications && options.email !== false) {
      results.email = await sendEmail(user.email, template.subject, template.html);
    }

    // Send in-app notification if enabled
    if (user.inAppNotifications && options.inApp !== false) {
      results.inApp = await sendInAppNotification(
        userId, 
        template.subject, 
        data.message || 'You have a new notification',
        data.type || 'info',
        data.redirectUrl
      );
    }

    return { success: true, results };
  } catch (error) {
    return { error: error.message };
  }
};

// Bulk notification for all users
const sendBulkNotification = async (title, message, type = 'info', userFilter = {}) => {
  try {
    const users = await User.find({ type: 'Client', ...userFilter });
    const results = [];

    for (const user of users) {
      const result = await sendNotification(user._id, 'general', {
        title,
        message,
        type
      });
      results.push({ userId: user._id, result });
    }

    return { success: true, results };
  } catch (error) {
    return { error: error.message };
  }
};

module.exports = {
  sendNotification,
  sendBulkNotification,
  sendEmail,
  sendInAppNotification
};