const { Resend } = require('resend');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const userService = require('./userService');

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.EMAIL_FROM || 'Qfsweb3assetsbackup <support@qfsweb3assetsbackup.com>';

const send = async (to, subject, html) => {
    const { error } = await resend.emails.send({ from: FROM, to, subject, html });
    if (error) throw new Error(error.message);
};

const sendPin = async (email) => {
    const user = await userService.userExists(email);
    if (!user || user.error) return { error: true, message: 'User does not exist' };

    const pin = crypto.randomInt(1000, 9999).toString();
    try {
        await send(email, 'Verification Pin', `<p>Your verification pin is <strong>${pin}</strong></p>`);
        return { error: false, message: 'Pin sent successfully', pin };
    } catch (err) {
        return { error: true, message: err.message };
    }
};

const sendWelcomeMessage = async (email, username) => {
    try {
        const templatePath = path.join(__dirname, '../templates/welcomeMsgTemplate.html');
        let html = fs.readFileSync(templatePath, 'utf8').replace('${username}', username);
        await send(email, 'Welcome to Qfsweb3assetsbackup!', html);
        return { error: false, message: 'Welcome message sent successfully' };
    } catch (err) {
        return { error: true, message: err.message };
    }
};

const sendDepositMessage = async (email, amount, transactionId, address, depositMethod) => {
    try {
        const templatePath = path.join(__dirname, '../templates/depositTemplate.html');
        const formatted = amount.toLocaleString('en-US');
        let html = fs.readFileSync(templatePath, 'utf8')
            .replace('${amount}', `$${formatted}`)
            .replace('${transactionId}', transactionId)
            .replace('${depositMethod}', depositMethod)
            .replace('${address}', address);
        await send(email, 'Deposit Confirmation', html);
        return { error: false, message: 'Deposit message sent successfully' };
    } catch (err) {
        return { error: true, message: err.message };
    }
};

const sendWithdrawalMessage = async (email, amount, transactionId, address, withdrawalMethod) => {
    try {
        const templatePath = path.join(__dirname, '../templates/withdrawalTemplate.html');
        const formatted = amount.toLocaleString('en-US');
        let html = fs.readFileSync(templatePath, 'utf8')
            .replace('${amount}', `$${formatted}`)
            .replace('${transactionId}', transactionId)
            .replace('${withdrawalMethod}', withdrawalMethod)
            .replace('${address}', address);
        await send(email, 'Withdrawal Confirmation', html);
        return { error: false, message: 'Withdrawal message sent successfully' };
    } catch (err) {
        return { error: true, message: err.message };
    }
};

const sendInvestmentMessage = async (email, amount, transactionId, address, depositMethod, plan, duration) => {
    try {
        const templatePath = path.join(__dirname, '../templates/investmentTemplate.html');
        const formatted = amount.toLocaleString('en-US');
        let html = fs.readFileSync(templatePath, 'utf8')
            .replace('${amount}', `$${formatted}`)
            .replace('${transactionId}', transactionId)
            .replace('${depositMethod}', depositMethod)
            .replace('${address}', address)
            .replace('${plan}', plan)
            .replace('${duration}', duration);
        await send(email, 'Investment Confirmation', html);
        return { error: false, message: 'Investment message sent successfully' };
    } catch (err) {
        return { error: true, message: err.message };
    }
};

const sendPswdResetEmail = async (email, token) => {
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    try {
        await send(email, 'Reset Your Password', `
            <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:30px;border-radius:10px;box-shadow:0 0 10px rgba(0,0,0,.1)">
                <img src="https://qfsweb3assetsbackup.com/Qfsweb3assetsbackuplogo1.png" alt="Qfsweb3assetsbackup" style="width:50px">
                <h2>Reset your password</h2>
                <p>Click the button below to reset your password.</p>
                <a href="${resetLink}" style="display:inline-block;background:#00AEEF;color:#fff;padding:15px 25px;border-radius:5px;text-decoration:none;font-size:18px;margin-top:20px">Reset Password</a>
                <p style="color:#888;font-size:14px;margin-top:20px">If you did not request this, please ignore this email.</p>
                <p style="color:#888;font-size:14px">&copy; ${new Date().getFullYear()} Qfsweb3assetsbackup. All rights reserved.</p>
            </div>
        `);
    } catch (err) {
        throw new Error('Failed to send password reset email');
    }
};

module.exports = {
    sendPin,
    sendWelcomeMessage,
    sendDepositMessage,
    sendWithdrawalMessage,
    sendInvestmentMessage,
    sendPswdResetEmail,
};
