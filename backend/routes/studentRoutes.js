
const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Protected Student Dashboard
router.get("/dashboard", authMiddleware, (req, res) => {

    if (req.user.role !== "student") {
        return res.status(403).json({
            message: "Access denied. Students only."
        });
    }

    res.json({
        message: "Welcome to Student Dashboard!",
        userId: req.user.id,
        role: req.user.role
    });
});

module.exports = router;
