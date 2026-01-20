const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');

router.get('/dashboard/:userId', dashboardController.getDashboard);
router.delete('/dashboard/:userId/cache', dashboardController.invalidateDashboardCache);

module.exports = router;
