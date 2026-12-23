const express = require("express");
const router = express.Router();

const {
    checkIn,
    checkOut,
    getMyAttendance,
    getAllAttendance,
    getAttendanceSummary
} = require("../controllers/attendanceController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

router.use(protect);

router.post("/check-in", checkIn);
router.post("/check-out", checkOut);

router.get("/my-attendance", getMyAttendance);

router.get(
    "/all",
    authorizeRoles("HR", "Manager"),
    getAllAttendance
);

router.get(
    "/summary",
    authorizeRoles("HR", "Manager"),
    getAttendanceSummary
);

module.exports = router;