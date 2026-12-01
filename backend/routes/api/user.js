
const express = require('express');
const router = express.Router();
const userController = require('../../controllers/userController');
const verifyRoles = require('../../middlewares/verifyRoles');
const fileUpload = require('express-fileupload');
const filesPayloadExists = require('../../middlewares/filesPayloadExists');
const fileExtLimiter = require('../../middlewares/fileExtLimiter');
const filesSizeLimiter = require('../../middlewares/filiesSizeLimiter');

const adminOnly = verifyRoles('Admin');

// ── Admin-only routes ─────────────────────────────────────────────────────────
router.route('/').get(adminOnly, userController.handleGetUSers);
router.route('/upgrade-requests').get(adminOnly, userController.handleGetUpgradeRequests);
router.route('/activate/:id').put(adminOnly, userController.handleActivateUser);
router.route('/deactivate/:id').put(adminOnly, userController.handleDeactivateUser);
router.route('/fund/:id').post(adminOnly, userController.handleFundUser);
router.route('/bonus/:id').post(adminOnly, userController.handleAddBonus);
router.route('/ai-trading-profit/:id').post(adminOnly, userController.handleAddAiTradingProfit);
router.route('/debit/:id').post(adminOnly, userController.handleDebitUser);
router.route('/fix-deposit/:id').put(adminOnly, userController.handleFixTotalDeposit);
router.route('/clear-balances/:id').put(adminOnly, userController.handleClearUserBalances);

// ── Self-service routes (any authenticated user) ──────────────────────────────
// IMPORTANT: all static paths must be declared BEFORE /:id to avoid Express
// matching them as the :id param and hitting the adminOnly guard.
router.route('/me').get(userController.handleGetMe);
router.route('/reqpswdreset').post(userController.requestPswdReset);
router.route('/resetpswd').post(userController.resetPassword);
router.route('/transfer-to-investment/:id').post(userController.handleTransferToInvestment);
router.route('/transfer-investment-to-main/:id').post(userController.handleTransferInvestmentToMain);
router.route('/transfer-to-trading/:id').post(userController.handleTransferToTrading);
router.route('/transfer-to-main/:id').post(userController.handleTransferToMain);
router.route('/redeem-bonus/:id').post(userController.handleRedeemBonus);
router.route('/profile/:id').put(
    fileUpload({ createParentPath: true }),
    filesPayloadExists,
    fileExtLimiter(['.png', '.jpg', '.jpeg', '.webp']),
    filesSizeLimiter,
    userController.handleUploadProfilePicture
);
router.route('/changepswd/:id').put(userController.handleChangePassword);

// ── Admin /:id — must be LAST so static paths above are matched first ─────────
router.route('/:id').get(adminOnly, userController.handleGetUser);

module.exports = router;
