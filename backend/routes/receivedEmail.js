const express = require('express');
const router = express.Router();
const c = require('../controllers/receivedEmailController');
const verifyRoles = require('../middlewares/verifyRoles');

router.get('/',          verifyRoles('Admin'), c.handleGetAll);
router.get('/:id',       verifyRoles('Admin'), c.handleGetOne);
router.put('/:id/read',  verifyRoles('Admin'), c.handleMarkRead);

module.exports = router;
