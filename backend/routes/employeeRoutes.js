
const express = require("express");
const router = express.Router();

const {
    addEmployee,
    getEmployees,
    updateEmployee,
    deleteEmployee
} = require("../controllers/employeeController");

const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, addEmployee);
router.get("/", protect, getEmployees);
router.put("/:id", protect, updateEmployee);
router.delete("/:id", protect, deleteEmployee);

module.exports = router;
