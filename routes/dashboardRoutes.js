const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { ensureAuthenticated } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/dashboard', ensureAuthenticated, authorize('superadmin', 'admin'), dashboardController.index);

module.exports = router;
