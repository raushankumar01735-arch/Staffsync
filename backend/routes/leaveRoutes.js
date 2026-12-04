
const express = require("express");
const router = express.Router();

const {
    applyLeave,
    getMyLeaves
} = require("../controllers/leaveController");

const { protect } = require("../middleware/authMiddleware");

// Apply for Leave
router.post("/", protect, applyLeave);

// Get My Leaves
router.get("/my-leaves", protect, getMyLeaves);

module.exports = router;
