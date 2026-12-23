
const express = require("express");
const router = express.Router();

const {
    applyLeave,
    getMyLeaves,
    getAllLeaves,
    updateLeaveStatus
} = require("../controllers/leaveController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Employee applies for leave
router.post("/", protect, applyLeave);

// Employee checks own leaves
router.get("/my-leaves", protect, getMyLeaves);

// HR and Manager check all employees' leaves
router.get(
    "/all",
    protect,
    authorizeRoles("HR", "Manager"),
    getAllLeaves
);

// HR and Manager approve/reject leave
router.patch(
    "/:id/status",
    protect,
    authorizeRoles("HR", "Manager"),
    updateLeaveStatus
);

module.exports = router;
