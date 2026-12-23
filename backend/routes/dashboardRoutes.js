
const express = require("express");
const router = express.Router();

const {
    getDashboardStats,
    getRecentActivities
} = require("../controllers/dashboardController");

const { protect } = require("../middleware/authMiddleware");

// Dashboard statistics
router.get("/stats", protect, getDashboardStats);

// Recent activities
router.get("/activities", protect, getRecentActivities);

module.exports = router;
