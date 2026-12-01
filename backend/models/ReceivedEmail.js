const mongoose = require('mongoose');

const ReceivedEmailSchema = new mongoose.Schema({
    from:       { type: String, required: true },
    to:         { type: String, required: true },
    subject:    { type: String, default: '(no subject)' },
    text:       { type: String, default: '' },
    html:       { type: String, default: '' },
    read:       { type: Boolean, default: false },
    resendId:   { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('ReceivedEmail', ReceivedEmailSchema);
