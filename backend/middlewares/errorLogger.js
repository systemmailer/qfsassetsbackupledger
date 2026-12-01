const {logEvents} = require('./logEvents');

const errorLogger = (err, req, res, next) => {
    logEvents(`${err.name}: ${err.message}`, 'errLog.txt');
    const isProd = process.env.NODE_ENV === 'production';
    res.status(500).json({ message: isProd ? 'Internal server error' : err.message });
}

module.exports = errorLogger;