
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/Dashboard.css";

function ManageExams() {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [exams, setExams] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    duration: "",
    passingMarks: ""
  });

  // Calculate Total Marks Automatically
  const totalMarks = questions
    .filter(q => selectedQuestions.includes(q._id))
    .reduce((total, q) => total + Number(q.marks), 0);

  // Fetch Questions and Examinations
  const fetchData = async () => {
    try {
      const q = await API.get("/questions");
      const e = await API.get("/exams");

      setQuestions(q.data);
      setExams(e.data);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load data"
      );
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Select or Unselect Questions
  const handleQuestionChange = (id) => {
    setSelectedQuestions(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  // Create Examination
  const handleSubmit = async (e) => {
    e.preventDefault();

    const duration = Number(form.duration);
    const passingMarks = Number(form.passingMarks);

    if (
      !form.title.trim() ||
      selectedQuestions.length === 0 ||
      duration <= 0 ||
      passingMarks < 0 ||
      passingMarks > totalMarks ||
      totalMarks <= 0
    ) {
      setMessage("Please enter valid examination details.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await API.post("/exams", {
        title: form.title.trim(),
        description: form.description.trim(),
        duration,
        totalMarks,
        passingMarks,
        questions: selectedQuestions
      });

      setMessage(response.data.message);

      setForm({
        title: "",
        description: "",
        duration: "",
        passingMarks: ""
      });

      setSelectedQuestions([]);

      await fetchData();

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to create exam"
      );
    } finally {
      setLoading(false);
    }
  };

  // Publish or Close Examination
  const updateStatus = async (id, status) => {
    try {
      const response = await API.patch(
        `/exams/${id}/status`,
        { status }
      );

      setMessage(response.data.message);
      await fetchData();

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to update status"
      );
    }
  };

  return (
    <div className="dashboard-container">

      <header className="dashboard-header">
        <h2>Manage Examinations</h2>

        <button onClick={() => navigate("/admin-dashboard")}>
          Back
        </button>
      </header>

      <div className="dashboard-content">

        <h1>Examination Management</h1>
        <p>Create and manage online examinations.</p>

        {/* Create Examination */}
        <div className="dashboard-card">

          <h3>Create New Exam</h3>

          <form onSubmit={handleSubmit}>

            <input
              type="text"
              placeholder="Enter Exam Title"
              value={form.title}
              onChange={e =>
                setForm({ ...form, title: e.target.value })
              }
              required
            />

            <input
              type="text"
              placeholder="Enter Description"
              value={form.description}
              onChange={e =>
                setForm({ ...form, description: e.target.value })
              }
            />

            <input
              type="number"
              min="1"
              placeholder="Duration (Minutes)"
              value={form.duration}
              onChange={e =>
                setForm({ ...form, duration: e.target.value })
              }
              required
            />

            <h3>Select Examination Questions</h3>

            {questions.map(question => (
              <p key={question._id}>
                <label>
                  <input
                    type="checkbox"
                    checked={selectedQuestions.includes(question._id)}
                    onChange={() =>
                      handleQuestionChange(question._id)
                    }
                  />

                  {" "}{question.questionText}
                  {" "}({question.marks} marks)
                </label>
              </p>
            ))}

            {questions.length === 0 && (
              <p>No questions available. Add questions first.</p>
            )}

            <h3>Total Marks: {totalMarks}</h3>

            <input
              type="number"
              min="0"
              max={totalMarks}
              placeholder="Passing Marks"
              value={form.passingMarks}
              onChange={e =>
                setForm({ ...form, passingMarks: e.target.value })
              }
              required
            />

            <button
              type="submit"
              disabled={
                loading ||
                questions.length === 0 ||
                selectedQuestions.length === 0
              }
            >
              {loading ? "Creating..." : "Create Exam"}
            </button>

          </form>
        </div>

        {/* Examination List */}
        <div className="dashboard-card">

          <h3>Examination List ({exams.length})</h3>

          {exams.map(exam => (
            <div className="dashboard-card" key={exam._id}>

              <h4>{exam.title}</h4>

              <p>Description: {exam.description}</p>
              <p>Duration: {exam.duration} minutes</p>
              <p>Total Marks: {exam.totalMarks}</p>
              <p>Passing Marks: {exam.passingMarks}</p>
              <p>Questions: {exam.questions?.length || 0}</p>
              <p>Status: {exam.status}</p>

              {exam.status === "draft" && (
                <button
                  onClick={() =>
                    updateStatus(exam._id, "published")
                  }
                >
                  Publish Exam
                </button>
              )}

              {exam.status === "published" && (
                <button
                  onClick={() =>
                    updateStatus(exam._id, "closed")
                  }
                >
                  Close Exam
                </button>
              )}

            </div>
          ))}

          {exams.length === 0 && (
            <p>No examinations created yet.</p>
          )}

        </div>

        <p>{message}</p>

      </div>
    </div>
  );
}

export default ManageExams;
