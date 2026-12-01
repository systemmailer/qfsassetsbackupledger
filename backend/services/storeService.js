const Store = require('../models/Store');

const createProduct = async (data) => {
    try {
        const product = await Store.create({
            name: data.name,
            description: data.description || '',
            price: data.price,
            image: data.image || '',
            category: data.category || 'card',
            stock: data.stock || 0,
            isActive: data.isActive !== undefined ? data.isActive : true,
        });
        return { product };
    } catch (err) {
        return { error: err.message };
    }
};

const getActiveProducts = async ({ page = 1, limit = 20 } = {}) => {
    try {
        const skip = (page - 1) * limit;
        const [products, total] = await Promise.all([
            Store.find({ isActive: true }).sort({ createdAt: -1 }).skip(skip).limit(limit),
            Store.countDocuments({ isActive: true }),
        ]);
        return { products, page, totalPage: Math.ceil(total / limit) };
    } catch (err) {
        return { error: err.message };
    }
};

const getAllProducts = async ({ page = 1, limit = 20 } = {}) => {
    try {
        const skip = (page - 1) * limit;
        const [products, total] = await Promise.all([
            Store.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
            Store.countDocuments(),
        ]);
        return { products, page, totalPage: Math.ceil(total / limit) };
    } catch (err) {
        return { error: err.message };
    }
};

const getProduct = async (id) => {
    try {
        const product = await Store.findById(id);
        if (!product) return { error: 'Product not found' };
        return { product };
    } catch (err) {
        return { error: err.message };
    }
};

const updateProduct = async (id, data) => {
    try {
        const product = await Store.findByIdAndUpdate(id, data, { new: true });
        if (!product) return { error: 'Product not found' };
        return { product };
    } catch (err) {
        return { error: err.message };
    }
};

const deleteProduct = async (id) => {
    try {
        await Store.findByIdAndDelete(id);
        return { success: true };
    } catch (err) {
        return { error: err.message };
    }
};

module.exports = { createProduct, getActiveProducts, getAllProducts, getProduct, updateProduct, deleteProduct };
