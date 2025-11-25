const express = require('express');
const router = express.Router();
const auth = require('../../Middleware/AdminAuth');

// Import controller functions
const {
    getDashboardStats,
    getRecentActivities
} = require('../../Controller/Admin/DashboardController');

// All dashboard routes require admin authentication
router.use(auth.requireAuth);

// Get dashboard statistics
router.get('/stats', getDashboardStats);

// Get recent activities
router.get('/activities', getRecentActivities);

module.exports = router;