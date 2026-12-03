
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/Dashboard.css";

function ManageQuestions() {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const emptyForm = {
    questionText: "",
    options: ["", "", "", ""],
    correctAnswer: "",
    marks: 1
  };

  const [form, setForm] = useState(emptyForm);

  // Fetch All Questions
  const fetchQuestions = async () => {
    try {
      const response = await API.get("/questions");
      setQuestions(response.data);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to load questions"
      );
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  // Handle Option Changes
  const handleOptionChange = (index, value) => {
    const updatedOptions = [...form.options];
    updatedOptions[index] = value;

    setForm({
      ...form,
      options: updatedOptions,
      correctAnswer: updatedOptions.includes(form.correctAnswer)
        ? form.correctAnswer
        : ""
    });
  };

  // Reset Form
  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
  };

  // Add or Update Question
  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanOptions = form.options.map(option => option.trim());

    if (
      !form.questionText.trim() ||
      cleanOptions.some(option => !option) ||
      new Set(cleanOptions).size !== 4 ||
      !cleanOptions.includes(form.correctAnswer) ||
      Number(form.marks) <= 0
    ) {
      setMessage(
        "Enter a question, four different options, a correct answer and valid marks."
      );
      return;
    }

    const questionData = {
      questionText: form.questionText.trim(),
      options: cleanOptions,
      correctAnswer: form.correctAnswer,
      marks: Number(form.marks)
    };

    try {
      setLoading(true);

      let response;

      if (editingId) {
        response = await API.put(
          `/questions/${editingId}`,
          questionData
        );
      } else {
        response = await API.post(
          "/questions",
          questionData
        );
      }

      setMessage(response.data.message);
      setForm(emptyForm);
      setEditingId(null);

      await fetchQuestions();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to save question"
      );
    } finally {
      setLoading(false);
    }
  };

  // Edit Question
  const editQuestion = (question) => {
    setEditingId(question._id);

    setForm({
      questionText: question.questionText,
      options: [...question.options],
      correctAnswer: question.correctAnswer,
      marks: question.marks
    });

    setMessage("Editing selected question.");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Delete Question
  const deleteQuestion = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this question?"
    );

    if (!confirmDelete) return;

    try {
      const response = await API.delete(`/questions/${id}`);

      setMessage(response.data.message);

      if (editingId === id) {
        resetForm();
      }

      await fetchQuestions();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to delete question"
      );
    }
  };

  return (
    <div className="dashboard-container">

      <header className="dashboard-header">
        <h2>Manage Questions</h2>

        <button onClick={() => navigate("/admin-dashboard")}>
          Back
        </button>
      </header>

      <div className="dashboard-content">

        <h1>Question Bank</h1>
        <p>Add, edit and manage examination questions.</p>

        {/* Add or Edit Form */}
        <div className="dashboard-card">

          <h3>
            {editingId ? "Edit Question" : "Add New Question"}
          </h3>

          <form onSubmit={handleSubmit}>

            <input
              type="text"
              placeholder="Enter Question"
              value={form.questionText}
              onChange={(e) =>
                setForm({
                  ...form,
                  questionText: e.target.value
                })
              }
              required
            />

            {form.options.map((option, index) => (
              <input
                key={index}
                type="text"
                placeholder={`Option ${index + 1}`}
                value={option}
                onChange={(e) =>
                  handleOptionChange(index, e.target.value)
                }
                required
              />
            ))}

            <select
              value={form.correctAnswer}
              onChange={(e) =>
                setForm({
                  ...form,
                  correctAnswer: e.target.value
                })
              }
              required
            >
              <option value="">Select Correct Answer</option>

              {form.options
                .filter(option => option.trim() !== "")
                .map((option, index) => (
                  <option key={index} value={option}>
                    {option}
                  </option>
                ))}
            </select>

            <input
              type="number"
              min="1"
              placeholder="Marks"
              value={form.marks}
              onChange={(e) =>
                setForm({
                  ...form,
                  marks: e.target.value
                })
              }
              required
            />

            <button type="submit" disabled={loading}>
              {loading
                ? "Saving..."
                : editingId
                  ? "Update Question"
                  : "Add Question"}
            </button>

            {editingId && (
              <button type="button" onClick={resetForm}>
                Cancel Edit
              </button>
            )}

          </form>
        </div>

        {/* Question List */}
        <div className="dashboard-card">

          <h3>Question List ({questions.length})</h3>

          {questions.map((question, index) => (
            <div key={question._id} className="dashboard-card">

              <h4>
                {index + 1}. {question.questionText}
              </h4>

              {question.options.map((option, i) => (
                <p key={i}>
                  {String.fromCharCode(65 + i)}. {option}
                  {option === question.correctAnswer && " ✓"}
                </p>
              ))}

              <p>Marks: {question.marks}</p>

              <button
                onClick={() => editQuestion(question)}
              >
                Edit
              </button>

              <button
                onClick={() => deleteQuestion(question._id)}
              >
                Delete
              </button>

            </div>
          ))}

          {questions.length === 0 && (
            <p>No questions added yet.</p>
          )}

        </div>

        <p>{message}</p>

      </div>
    </div>
  );
}

export default ManageQuestions;
