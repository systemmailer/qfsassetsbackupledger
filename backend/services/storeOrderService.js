const StoreOrder = require('../models/StoreOrder');
const crypto = require('crypto');

const genRefCode = () => {
    const s = () => crypto.randomBytes(3).toString('hex').toUpperCase();
    return `ORD-${s()}-${s()}`;
};

const createOrder = async (userId, data) => {
    try {
        const order = await StoreOrder.create({
            user:          userId,
            product:       data.productId,
            paymentMethod: data.paymentMethod,
            methodName:    data.methodName || '',
            depositId:     data.depositId  || null,
            refCode:       genRefCode(),
        });
        await order.populate('product', 'name image category price');
        return { order };
    } catch (err) {
        return { error: err.message };
    }
};

const getOrdersByUser = async (userId) => {
    try {
        const orders = await StoreOrder.find({ user: userId })
            .populate('product', 'name image category price')
            .sort({ createdAt: -1 });
        return { orders };
    } catch (err) {
        return { error: err.message };
    }
};

const getAllOrders = async ({ page = 1, limit = 20 } = {}) => {
    try {
        const skip = (page - 1) * limit;
        const [orders, total, pendingCount, completedCount, declinedCount] = await Promise.all([
            StoreOrder.find()
                .populate('user', 'firstname lastname email')
                .populate('product', 'name image category price')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit)),
            StoreOrder.countDocuments(),
            StoreOrder.countDocuments({ status: 'pending' }),
            StoreOrder.countDocuments({ status: 'completed' }),
            StoreOrder.countDocuments({ status: 'declined' }),
        ]);
        return { orders, page, totalPage: Math.ceil(total / limit), counts: { total, pending: pendingCount, completed: completedCount, declined: declinedCount } };
    } catch (err) {
        return { error: err.message };
    }
};

const updateOrderStatus = async (id, status, adminNotes = '') => {
    try {
        const order = await StoreOrder.findById(id);
        if (!order) return { error: 'Order not found' };
        order.status = status;
        if (adminNotes) order.adminNotes = adminNotes;
        await order.save();
        return { order };
    } catch (err) {
        return { error: err.message };
    }
};

module.exports = { createOrder, getOrdersByUser, getAllOrders, updateOrderStatus };
