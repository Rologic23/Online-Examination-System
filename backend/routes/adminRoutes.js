const Question = require("../models/Question");
const Exam = require("../models/Exam");
const Attempt = require("../models/Attempt");
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Admin Login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const admin = await User.findOne({ email, role: "admin" });

        if (!admin || !(await bcrypt.compare(password, admin.password))) {
            return res.status(401).json({
                message: "Invalid admin credentials"
            });
        }

        const token = jwt.sign(
            { id: admin._id, role: admin.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Admin login successful",
            token,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});



// Admin Dashboard
router.get("/dashboard", authMiddleware, (req, res) => {

    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Access denied. Admins only."
        });
    }

    res.json({
        message: "Welcome to Admin Dashboard!",
        adminId: req.user.id,
        role: req.user.role
    });
});



// Admin Dashboard Statistics
router.get("/statistics", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Admins only"
            });
        }

        const totalStudents = await User.countDocuments({
            role: "student"
        });

        const totalQuestions = await Question.countDocuments();

        const totalExams = await Exam.countDocuments();

        const totalAttempts = await Attempt.countDocuments();

        res.json({
            totalStudents,
            totalQuestions,
            totalExams,
            totalAttempts
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});



// View All Students
router.get("/students", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Admins only"
            });
        }

        const students = await User.find({ role: "student" })
            .select("-password");

        res.json({
            message: "Students fetched successfully",
            students
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});





// View All Examination Results
router.get("/results", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Admins only"
            });
        }

        const results = await Attempt.find({
            status: "submitted"
        })
        .populate("studentId", "name email")
        .populate("examId", "title totalMarks passingMarks")
        .select("studentId examId score result submittedAt");

        res.json({
            message: "Examination results fetched successfully",
            results
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
