
const express = require("express");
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

// Add Question
router.post("/", authMiddleware, adminOnly, async (req, res) => {
    try {
        const { questionText, options, correctAnswer, marks } = req.body;

        if (!questionText || !Array.isArray(options) ||
            options.length !== 4 || !options.includes(correctAnswer) ||
            !Number.isFinite(marks) || marks <= 0) {
            return res.status(400).json({
                message: "Enter valid question details"
            });
        }

        const question = await Question.create({
            questionText,
            options,
            correctAnswer,
            marks,
            createdBy: req.user.id
        });

        res.status(201).json({
            message: "Question added successfully",
            question
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// View All Questions
router.get("/", authMiddleware, adminOnly, async (req, res) => {
    try {
        const questions = await Question.find();
        res.json(questions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update Question
router.put("/:id", authMiddleware, adminOnly, async (req, res) => {
    try {
        const { questionText, options, correctAnswer, marks } = req.body;

        if (!questionText || !Array.isArray(options) ||
            options.length !== 4 || !options.includes(correctAnswer) ||
            !Number.isFinite(marks) || marks <= 0) {
            return res.status(400).json({
                message: "Please enter valid question details"
            });
        }

        const question = await Question.findByIdAndUpdate(
            req.params.id,
            { questionText, options, correctAnswer, marks },
            { new: true, runValidators: true }
        );

        if (!question) {
            return res.status(404).json({
                message: "Question not found"
            });
        }

        res.json({
            message: "Question updated successfully",
            question
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete Question
router.delete("/:id", authMiddleware, adminOnly, async (req, res) => {
    try {
        const question = await Question.findByIdAndDelete(req.params.id);

        if (!question) {
            return res.status(404).json({
                message: "Question not found"
            });
        }

        res.json({ message: "Question deleted successfully" });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
