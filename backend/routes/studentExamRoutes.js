
const express = require("express");
const mongoose = require("mongoose");

const Exam = require("../models/Exam");
const Question = require("../models/Question");
const Attempt = require("../models/Attempt");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Student Access Check
const studentOnly = (req, res, next) => {
    if (req.user.role !== "student") {
        return res.status(403).json({
            message: "Students only"
        });
    }
    next();
};

// View Published Exams
router.get("/available", authMiddleware, studentOnly, async (req, res) => {
    try {
        const exams = await Exam.find({
            status: "published"
        }).select("-__v");

        res.json(exams);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Start or Resume Examination
router.post("/:examId/start", authMiddleware, studentOnly, async (req, res) => {
    try {
        const { examId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(examId)) {
            return res.status(400).json({
                message: "Invalid exam ID"
            });
        }

        const exam = await Exam.findOne({
            _id: examId,
            status: "published"
        }).populate({
            path: "questions",
            select: "questionText options marks"
        });

        if (!exam) {
            return res.status(404).json({
                message: "Exam not found or not available"
            });
        }

        if (!exam.questions.length) {
            return res.status(400).json({
                message: "This exam has no questions"
            });
        }

        let attempt = await Attempt.findOne({
            studentId: req.user.id,
            examId: exam._id
        });

        if (attempt && attempt.status === "submitted") {
            return res.status(400).json({
                message: "You have already attempted this exam"
            });
        }

        if (!attempt) {
            attempt = await Attempt.create({
                studentId: req.user.id,
                examId: exam._id
            });
        }

        const deadline = new Date(
            attempt.startedAt.getTime() + exam.duration * 60000
        );

        const remainingSeconds = Math.max(
            0,
            Math.ceil((deadline.getTime() - Date.now()) / 1000)
        );

        res.json({
            message: "Exam started successfully",
            attemptId: attempt._id,
            duration: exam.duration,
            remainingSeconds,
            questions: exam.questions,
            answers: attempt.answers
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Save Student Answer
router.post("/:examId/save-answer", authMiddleware, studentOnly, async (req, res) => {
    try {
        const { examId } = req.params;
        const { attemptId, questionId, selectedAnswer } = req.body;

        if (
            !mongoose.Types.ObjectId.isValid(examId) ||
            !mongoose.Types.ObjectId.isValid(attemptId) ||
            !mongoose.Types.ObjectId.isValid(questionId) ||
            typeof selectedAnswer !== "string"
        ) {
            return res.status(400).json({
                message: "Invalid answer details"
            });
        }

        const exam = await Exam.findById(examId);

        if (!exam) {
            return res.status(404).json({
                message: "Exam not found"
            });
        }

        if (!exam.questions.some(
            id => id.toString() === questionId
        )) {
            return res.status(400).json({
                message: "Invalid question"
            });
        }

        const question = await Question.findById(questionId);

        if (!question || !question.options.includes(selectedAnswer)) {
            return res.status(400).json({
                message: "Invalid answer option"
            });
        }

        const deadline = new Date();

        const attempt = await Attempt.findOne({
            _id: attemptId,
            examId,
            studentId: req.user.id,
            status: "in-progress",
            startedAt: { $lte: deadline }
        });

        if (!attempt) {
            return res.status(404).json({
                message: "Active attempt not found"
            });
        }

        const examDeadline = new Date(
            attempt.startedAt.getTime() + exam.duration * 60000
        );

        if (Date.now() >= examDeadline.getTime()) {
            return res.status(400).json({
                message: "Examination time has expired"
            });
        }

        const existingAnswer = attempt.answers.find(
            answer => answer.questionId.toString() === questionId
        );

        if (existingAnswer) {
            existingAnswer.selectedAnswer = selectedAnswer;
        } else {
            attempt.answers.push({
                questionId,
                selectedAnswer
            });
        }

        await attempt.save();

        res.json({
            message: "Answer saved successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Submit Examination
router.post("/:examId/submit", authMiddleware, studentOnly, async (req, res) => {
    try {
        const { examId } = req.params;
        const { attemptId, answers } = req.body;

        if (
            !mongoose.Types.ObjectId.isValid(examId) ||
            !mongoose.Types.ObjectId.isValid(attemptId) ||
            !Array.isArray(answers)
        ) {
            return res.status(400).json({
                message: "Invalid examination submission details"
            });
        }

        const attempt = await Attempt.findOne({
            _id: attemptId,
            examId,
            studentId: req.user.id,
            status: "in-progress"
        });

        if (!attempt) {
            return res.status(404).json({
                message: "Active attempt not found or already submitted"
            });
        }

        const exam = await Exam.findById(examId);

        if (!exam) {
            return res.status(404).json({
                message: "Exam not found"
            });
        }

        const deadline = new Date(
            attempt.startedAt.getTime() + exam.duration * 60000
        );

        const timeExpired = Date.now() >= deadline.getTime();

        const questionIds = exam.questions.map(
            id => id.toString()
        );

        const submittedIds = new Set();

        for (const answer of answers) {
            if (
                !answer.questionId ||
                !mongoose.Types.ObjectId.isValid(answer.questionId) ||
                typeof answer.selectedAnswer !== "string"
            ) {
                return res.status(400).json({
                    message: "Invalid answer details"
                });
            }

            const questionId = answer.questionId.toString();

            if (
                !questionIds.includes(questionId) ||
                submittedIds.has(questionId)
            ) {
                return res.status(400).json({
                    message: "Invalid or duplicate question answer"
                });
            }

            submittedIds.add(questionId);
        }

        // Merge submitted answers with saved answers
        const answerMap = new Map();

        attempt.answers.forEach(answer => {
            answerMap.set(
                answer.questionId.toString(),
                answer.selectedAnswer
            );
        });

        answers.forEach(answer => {
            answerMap.set(
                answer.questionId.toString(),
                answer.selectedAnswer
            );
        });

        const questions = await Question.find({
            _id: { $in: exam.questions }
        });

        const questionMap = new Map(
            questions.map(question => [
                question._id.toString(),
                question
            ])
        );

        let score = 0;
        const savedAnswers = [];

        for (const [questionId, selectedAnswer] of answerMap) {
            const question = questionMap.get(questionId);

            if (!question || !question.options.includes(selectedAnswer)) {
                return res.status(400).json({
                    message: "Invalid saved answer"
                });
            }

            if (question.correctAnswer === selectedAnswer) {
                score += question.marks;
            }

            savedAnswers.push({
                questionId: question._id,
                selectedAnswer
            });
        }

        const result = score >= exam.passingMarks ? "pass" : "fail";

        const updatedAttempt = await Attempt.findOneAndUpdate(
            {
                _id: attemptId,
                studentId: req.user.id,
                examId,
                status: "in-progress"
            },
            {
                $set: {
                    answers: savedAnswers,
                    score,
                    result,
                    status: "submitted",
                    submittedAt: new Date()
                }
            },
            { new: true }
        );

        if (!updatedAttempt) {
            return res.status(400).json({
                message: "Examination has already been submitted"
            });
        }

        res.json({
            message: timeExpired
                ? "Time expired. Examination submitted."
                : "Exam submitted successfully",
            score,
            totalMarks: exam.totalMarks,
            result: updatedAttempt.result,
            timeExpired
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// View Student Results
router.get("/results", authMiddleware, studentOnly, async (req, res) => {
    try {
        const results = await Attempt.find({
            studentId: req.user.id,
            status: "submitted"
        })
        .populate("examId", "title totalMarks passingMarks")
        .select("examId score result submittedAt");

        res.json({
            message: "Student results fetched successfully",
            results
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
