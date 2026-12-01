const express = require('express');
const router = express.Router();
const kycController = require('../controllers/kycController');
const verifyJWT = require('../middlewares/verifyJwt');
const verifyRoles = require('../middlewares/verifyRoles');

// Apply JWT verification to all routes
router.use(verifyJWT);

// User routes
router.route('/submit/:level')
    .post(kycController.handleSubmitKYC);

router.route('/status')
    .get(kycController.handleGetUserKYC);

// Admin routes
router.route('/review/:id')
    .put(verifyRoles('Admin'), kycController.handleReviewKYC);

router.route('/all')
    .get(verifyRoles('Admin'), kycController.handleGetAllKYCs);

module.exports = router;