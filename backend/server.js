require('dotenv').config();
const express = require('express');
const app = express();
const path = require('path');
const { logger } = require('./middlewares/logEvents');
const errorLogger = require('./middlewares/errorLogger');
const cors = require('cors');
const corsOptions = require('./config/corsOptions');
const connectDB = require('./config/connectDb');
const axios = require('axios');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const credentials = require('./middlewares/credentials');
const verifyJwt = require('./middlewares/verifyJwt');
const fileUpload = require('express-fileupload');
const tradeService = require('./services/tradeService');
const cronJob = require('./jobs/settlePosition');
const tradeCronJob = require('./jobs/settleTrade');
const goldCronJob = require('./jobs/settleGoldTrades');

// Prevent unhandled rejections from crashing the Render process
process.on('unhandledRejection', (reason) => {
    console.error('[unhandledRejection]', reason && reason.message ? reason.message : reason);
});
process.on('uncaughtException', (err) => {
    console.error('[uncaughtException]', err && err.message ? err.message : err);
});

const PORT = process.env.PORT || 3500;

connectDB();

app.use(logger);
app.use(credentials);
app.use(cors(corsOptions));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());
app.use(fileUpload({ useTempFiles: false, limits: { fileSize: 10 * 1024 * 1024 } }));
app.use('/', express.static(path.join(__dirname, '/public')));

// ── Public routes (no JWT required) ─────────────────────────────────────────
app.use('/', require('./routes/root'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/login', require('./routes/login'));
app.use('/api/logout', require('./routes/logout'));
app.use('/api/refresh', require('./routes/refresh'));
app.use('/api/email', require('./routes/email'));

// Public store browse (no auth)
app.use('/api/store', require('./routes/store'));

// Crypto news proxy
app.get('/api/crypto-news', async (req, res) => {
    try {
        const response = await axios.get(
            `https://finnhub.io/api/v1/news?category=crypto&token=${process.env.FINNHUB_API_KEY}`
        );
        res.json(response.data);
    } catch (err) {
        res.status(500).send('Error fetching news');
    }
});

// Keep-alive ping endpoint
app.get('/api/ping', (req, res) => res.json({ ok: true, t: Date.now() }));

// ── JWT-protected routes ─────────────────────────────────────────────────────
app.use(verifyJwt);

app.use('/api/admin', require('./routes/admin'));
app.use('/api/client', require('./routes/client'));
app.use('/api/investmentplan', require('./routes/investmentplan'));
app.use('/api/inappmessage', require('./routes/inappmessage'));
app.use('/api/user', require('./routes/api/user'));
app.use('/api/messagereq', require('./routes/messagereq'));
app.use('/api/crypto', require('./routes/crypto'));
app.use('/api/position', require('./routes/position'));
app.use('/api/gold', require('./routes/goldTrade'));
app.use('/api/vault', require('./routes/vault'));

// Existing protected routes
app.use('/api/trade', require('./routes/trade'));
app.use('/api/withdrawal', require('./routes/withdrawal'));
app.use('/api/deposit', require('./routes/deposit'));
app.use('/api/depositmethod', require('./routes/depositmethod'));
app.use('/api/withdrawalmethod', require('./routes/withdrawalmethod'));
app.use('/api/investment', require('./routes/investment'));
app.use('/api/transaction', require('./routes/transactions'));
app.use('/api/kyc', require('./routes/kyc'));
app.use('/api/signal', require('./routes/signal'));
app.use('/api/statistics', require('./routes/statistics'));
app.use('/api/user-management', require('./routes/userManagement'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/admin-email', require('./routes/adminEmail'));

// ── New protected routes ─────────────────────────────────────────────────────
app.use('/api/medbed', require('./routes/medbed'));
app.use('/api/qfsagency', require('./routes/qfsagency'));
app.use('/api/401k', require('./routes/fouroneok'));
app.use('/api/card', require('./routes/card'));
app.use('/api/giftcard', require('./routes/giftcard'));
app.use('/api/refund', require('./routes/refund'));
app.use('/api/trb', require('./routes/trb'));
app.use('/api/walletlink', require('./routes/walletlink'));
app.use('/api/multilink', require('./routes/multilink'));
app.use('/api/received-email', require('./routes/receivedEmail'));

// ── 404 fallback ─────────────────────────────────────────────────────────────
app.get('*/', (req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'views', '404.html'));
});

app.use(errorLogger);

mongoose.connection.once('open', async () => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);

        // Keep-alive ping every 10 minutes to prevent Render free tier spin-down
        const SELF_URL = process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;
        setInterval(async () => {
            try {
                await axios.get(`${SELF_URL}/api/ping`);
                console.log('[keep-alive] ping ok');
            } catch (e) {
                console.warn('[keep-alive] ping failed:', e.message);
            }
        }, 10 * 60 * 1000);
    });
});
