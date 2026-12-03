
import { useEffect, useState, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/Dashboard.css";

function ExamPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const examId = location.state?.examId;

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [attemptId, setAttemptId] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [message, setMessage] = useState("Loading examination...");
  const [saveStatus, setSaveStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submittedRef = useRef(false);
  const startRequestedRef = useRef(false);
  const pendingSaves = useRef(new Map());

  // Start or Resume Examination
  useEffect(() => {
    if (!examId) {
      navigate("/available-exams");
      return;
    }

    if (startRequestedRef.current) return;
    startRequestedRef.current = true;

    const startExam = async () => {
      try {
        const response = await API.post(
          `/student/exams/${examId}/start`
        );

        setQuestions(response.data.questions);
        setAttemptId(response.data.attemptId);
        setTimeLeft(response.data.remainingSeconds);

        // Restore previously saved answers
        const savedAnswers = {};

        response.data.answers.forEach(answer => {
          savedAnswers[answer.questionId] =
            answer.selectedAnswer;
        });

        setAnswers(savedAnswers);
        setMessage("");

      } catch (error) {
        setMessage(
          error.response?.data?.message ||
          "Unable to start examination"
        );
      }
    };

    startExam();
  }, [examId, navigate]);

  // Countdown Timer
  useEffect(() => {
    if (!attemptId || questions.length === 0 || timeLeft <= 0) {
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, attemptId, questions.length]);

  // Save Answer Automatically
  const handleAnswer = (questionId, selectedAnswer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: selectedAnswer
    }));

    setSaveStatus("Saving answer...");

    const previousSave =
      pendingSaves.current.get(questionId) || Promise.resolve();

    const saveTask = previousSave
      .catch(() => {})
      .then(() => API.post(
        `/student/exams/${examId}/save-answer`,
        {
          attemptId,
          questionId,
          selectedAnswer
        }
      ));

    pendingSaves.current.set(questionId, saveTask);

    saveTask.then(() => {
      if (pendingSaves.current.get(questionId) === saveTask) {
        pendingSaves.current.delete(questionId);
        setSaveStatus("All answers saved");
      }
    }).catch(() => {
      if (pendingSaves.current.get(questionId) === saveTask) {
        pendingSaves.current.delete(questionId);
        setSaveStatus(
          "Answer saving failed. It will be included when you submit."
        );
      }
    });
  };

  // Submit Examination
  const handleSubmit = useCallback(async () => {
    if (submitting || submittedRef.current || !attemptId) {
      return;
    }

    submittedRef.current = true;
    setSubmitting(true);

    try {
      // Wait for any pending answer saves
      await Promise.allSettled(
        Array.from(pendingSaves.current.values())
      );

      const formattedAnswers = Object.entries(answers).map(
        ([questionId, selectedAnswer]) => ({
          questionId,
          selectedAnswer
        })
      );

      const response = await API.post(
        `/student/exams/${examId}/submit`,
        {
          attemptId,
          answers: formattedAnswers
        }
      );

      alert(
        `Exam Submitted Successfully!\nScore: ${response.data.score}\nResult: ${response.data.result}`
      );

      navigate("/results", { replace: true });

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to submit examination"
      );

      submittedRef.current = false;
      setSubmitting(false);
    }
  }, [submitting, attemptId, answers, examId, navigate]);

  // Automatic Submission
  useEffect(() => {
    if (
      timeLeft === 0 &&
      attemptId &&
      questions.length > 0 &&
      !submittedRef.current
    ) {
      handleSubmit();
    }
  }, [timeLeft, attemptId, questions.length, handleSubmit]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="dashboard-container">

      <header className="dashboard-header">
        <h2>Online Examination</h2>

        <h3>
          Time Left: {minutes}:
          {String(seconds).padStart(2, "0")}
        </h3>
      </header>

      <div className="dashboard-content">

        <h1>Answer the Questions</h1>

        {message && <p>{message}</p>}

        {questions.map((question, index) => (
          <div className="dashboard-card" key={question._id}>

            <h3>
              {index + 1}. {question.questionText}
            </h3>

            <p>Marks: {question.marks}</p>

            {question.options.map(option => (
              <p key={option}>
                <label>
                  <input
                    type="radio"
                    name={question._id}
                    value={option}
                    checked={answers[question._id] === option}
                    onChange={() =>
                      handleAnswer(question._id, option)
                    }
                    disabled={submitting || timeLeft === 0}
                  />

                  {" "}{option}
                </label>
              </p>
            ))}

          </div>
        ))}

        {questions.length > 0 && (
          <>
            <p>Total Questions: {questions.length}</p>

            <p>{saveStatus}</p>

            <button
              onClick={handleSubmit}
              disabled={submitting || timeLeft === 0}
            >
              {submitting
                ? "Submitting..."
                : "Submit Examination"}
            </button>
          </>
        )}

        <br />

        <button
          onClick={() => navigate("/available-exams")}
          disabled={submitting || attemptId !== ""}
        >
          Back
        </button>

      </div>
    </div>
  );
}

export default ExamPage;
