const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ArchiveTradeschema = new Schema({
    trades: [{
        type: Schema.Types.ObjectId,
        ref: 'Trade'
    }]
    
});

module.exports = mongoose.model('ArchiveTrade', ArchiveTradeschema);