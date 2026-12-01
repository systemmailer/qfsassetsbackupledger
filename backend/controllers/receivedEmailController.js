const { Resend } = require('resend');
const ReceivedEmail = require('../models/ReceivedEmail');

const resend = new Resend(process.env.RESEND_API_KEY);

// GET /api/received-email — fetch list from Resend, merge read state from DB
const handleGetAll = async (req, res) => {
    const { data, error } = await resend.emails.receiving.list();
    if (error) return res.status(502).json({ error: error.message || 'Failed to fetch inbox' });

    const raw = data?.data || [];

    // fetch read states from DB for these ids
    const ids = raw.map(e => e.id);
    const dbRecords = await ReceivedEmail.find({ resendId: { $in: ids } }).lean();
    const readMap = Object.fromEntries(dbRecords.map(r => [r.resendId, r.read]));

    const emails = raw.map(e => ({
        _id:       e.id,
        from:      e.from,
        to:        Array.isArray(e.to) ? e.to.join(', ') : e.to,
        subject:   e.subject,
        createdAt: e.created_at,
        read:      readMap[e.id] || false,
    }));

    res.json({ success: true, emails, totalPage: 1 });
};

// GET /api/received-email/:id — fetch single email body from Resend
const handleGetOne = async (req, res) => {
    const { data, error } = await resend.emails.receiving.get(req.params.id);
    if (error) return res.status(404).json({ error: error.message || 'Email not found' });

    const email = {
        _id:       data.id,
        from:      data.from,
        to:        Array.isArray(data.to) ? data.to.join(', ') : data.to,
        subject:   data.subject,
        createdAt: data.created_at,
        html:      data.html || null,
        text:      data.text || null,
    };
    res.json({ success: true, email });
};

// PUT /api/received-email/:id/read — upsert read state in DB
const handleMarkRead = async (req, res) => {
    try {
        await ReceivedEmail.findOneAndUpdate(
            { resendId: req.params.id },
            { resendId: req.params.id, read: true },
            { upsert: true, new: true }
        );
        return res.status(200).json({ success: true });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

module.exports = { handleGetAll, handleGetOne, handleMarkRead };
