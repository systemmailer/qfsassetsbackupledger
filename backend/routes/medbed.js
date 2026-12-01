const express = require('express');
const router = express.Router();
const c = require('../controllers/medBedController');
const verifyRoles = require('../middlewares/verifyRoles');

// User
router.post('/', c.handleCreateBooking);
router.get('/mine', c.handleGetMyBookings);

// Admin
router.get('/all', verifyRoles('Admin'), c.handleGetAllBookings);
router.put('/:id/status', verifyRoles('Admin'), c.handleUpdateStatus);
router.delete('/:id', verifyRoles('Admin'), c.handleDelete);

module.exports = router;
