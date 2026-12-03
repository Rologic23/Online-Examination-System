
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/Dashboard.css";

function AvailableExams() {
  const [exams, setExams] = useState([]);
  const [message, setMessage] = useState("Loading exams...");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await API.get("/student/exams/available");
        setExams(response.data);
        setMessage("");
      } catch (error) {
        setMessage(
          error.response?.data?.message || "Unable to load exams"
        );
      }
    };

    fetchExams();
  }, []);

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>Available Examinations</h2>
        <button onClick={() => navigate("/student-dashboard")}>
          Back
        </button>
      </header>

      <div className="dashboard-content">
        <h1>Available Exams</h1>
        <p>Select an examination to continue.</p>

        {message && <p>{message}</p>}

        <div className="dashboard-cards">
          {exams.map(exam => (
            <div className="dashboard-card" key={exam._id}>
              <h3>{exam.title}</h3>
              <p>{exam.description}</p>
              <p>Duration: {exam.duration} minutes</p>
              <p>Total Marks: {exam.totalMarks}</p>
              <button onClick={() => navigate("/exam", {
  state: { examId: exam._id }
})}>
  Start Exam
</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AvailableExams;
