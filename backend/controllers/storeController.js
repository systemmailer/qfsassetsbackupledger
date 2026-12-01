const { createProduct, getActiveProducts, getAllProducts, getProduct, updateProduct, deleteProduct } = require('../services/storeService');

const handleCreateProduct = async (req, res) => {
    try {
        const result = await createProduct(req.body);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(201).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleGetActiveProducts = async (req, res) => {
    try {
        const result = await getActiveProducts({ page: req.query.page, limit: req.query.limit });
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleGetAllProducts = async (req, res) => {
    try {
        const result = await getAllProducts({ page: req.query.page, limit: req.query.limit });
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleGetProduct = async (req, res) => {
    try {
        const result = await getProduct(req.params.id);
        if (result.error) return res.status(404).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleUpdateProduct = async (req, res) => {
    try {
        const result = await updateProduct(req.params.id, req.body);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

const handleDeleteProduct = async (req, res) => {
    try {
        const result = await deleteProduct(req.params.id);
        if (result.error) return res.status(400).json({ error: result.error });
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

module.exports = { handleCreateProduct, handleGetActiveProducts, handleGetAllProducts, handleGetProduct, handleUpdateProduct, handleDeleteProduct };
