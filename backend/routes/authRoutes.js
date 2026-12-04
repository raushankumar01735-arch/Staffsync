
const express = require("express");
const router = express.Router();

const { registerUser, loginUser, getProfile } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// Registration API
router.post("/register", registerUser);

// Login API
router.post("/login", loginUser);

//Protected Profile API
router.get("/profile", protect, getProfile);

module.exports = router;
