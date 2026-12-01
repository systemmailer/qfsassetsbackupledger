const express = require('express');
const router = express.Router();
const clientController = require('../controllers/clientController');
const verifyRoles = require('../middlewares/verifyRoles');

const adminOrCoord = verifyRoles('Admin', 'Cordinator');

router.route('/')
    .get(adminOrCoord, clientController.getAllClientsHandler)
    .put(adminOrCoord, clientController.updateClientHandler);
router.route('/search')
    .get(adminOrCoord, clientController.handleSearchClients);
router.route('/verify/:id')
    .put(adminOrCoord, clientController.handleVerifyClient);
router.route('/unverify/:id')
    .put(adminOrCoord, clientController.handleUnverifyClient);
router.route('/onmain/:id')
    .put(adminOrCoord, clientController.handleOnMaintenanceAlert);
router.route('/offmain/:id')
    .put(adminOrCoord, clientController.handleOffMaintenanceAlert);
router.route('/onsec/:id')
    .put(adminOrCoord, clientController.handleOnSecurityAlert);
router.route('/offsec/:id')
    .put(adminOrCoord, clientController.handleOffSecurityAlert);
router.route('/onplan/:id')
    .put(adminOrCoord, clientController.handleOnPlanUpgradeAlert);
router.route('/offplan/:id')
    .put(adminOrCoord, clientController.handleOffPlanUpgradeAlert);
router.route('/:id')
    .get(adminOrCoord, clientController.getClientHandler)
    .delete(adminOrCoord, clientController.deleteClientHandler);

module.exports = router;
