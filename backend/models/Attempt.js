
const mongoose = require("mongoose");

const attemptSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    examId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Exam",
        required: true
    },
    answers: [{
        questionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Question"
        },
        selectedAnswer: String
    }],
    startedAt: {
        type: Date,
        default: Date.now
    },
    submittedAt: Date,
    status: {
        type: String,
        enum: ["in-progress", "submitted"],
        default: "in-progress"
    },
    score: {
        type: Number,
        default: 0
    },
    result: {
        type: String,
        enum: ["pass", "fail"],
    }
}, { timestamps: true });

module.exports = mongoose.model("Attempt", attemptSchema);
