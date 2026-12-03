
const express = require("express");
const Exam = require("../models/Exam");
const Question = require("../models/Question");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Admin access check
const adminOnly = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Admins only" });
    }
    next();
};

// Create Exam
router.post("/", authMiddleware, adminOnly, async (req, res) => {
    try {
        const {
            title, description, questions,
            duration, totalMarks, passingMarks
        } = req.body;

        if (!title || !Array.isArray(questions) ||
            questions.length === 0 || !duration ||
            !totalMarks || passingMarks == null ||
            passingMarks < 0 || passingMarks > totalMarks) {
            return res.status(400).json({
                message: "Please enter valid exam details"
            });
        }

        const count = await Question.countDocuments({
            _id: { $in: questions }
        });

        if (count !== questions.length) {
            return res.status(400).json({
                message: "One or more questions are invalid"
            });
        }

        const exam = await Exam.create({
            title,
            description,
            questions,
            duration,
            totalMarks,
            passingMarks,
            createdBy: req.user.id
        });

        res.status(201).json({
            message: "Exam created successfully",
            exam
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// View All Exams
router.get("/", authMiddleware, adminOnly, async (req, res) => {
    try {
        const exams = await Exam.find().populate("questions");
        res.json(exams);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});



// Update Exam Status
router.patch("/:id/status", authMiddleware, adminOnly, async (req, res) => {
    try {
        const { status } = req.body;

        if (!["draft", "published", "closed"].includes(status)) {
            return res.status(400).json({
                message: "Invalid exam status"
            });
        }

        const exam = await Exam.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!exam) {
            return res.status(404).json({
                message: "Exam not found"
            });
        }

        res.json({
            message: "Exam status updated successfully",
            exam
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
