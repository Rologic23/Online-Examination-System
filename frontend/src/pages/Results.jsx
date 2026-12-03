
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/Dashboard.css";

function Results() {
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("Loading results...");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await API.get("/student/exams/results");

        setResults(response.data.results || []);

        setMessage(
          response.data.results?.length === 0
            ? "No examination results available yet."
            : ""
        );

      } catch (error) {
        setMessage(
          error.response?.data?.message || "Unable to load results"
        );
      }
    };

    fetchResults();
  }, []);

  return (
    <div className="dashboard-container">

      <header className="dashboard-header">
        <h2>My Examination Results</h2>

        <button onClick={() => navigate("/student-dashboard")}>
          Back
        </button>
      </header>

      <div className="dashboard-content">

        <h1>My Results</h1>
        <p>Check your examination performance.</p>

        {message && <p>{message}</p>}

        <div className="dashboard-cards">

          {results.map(item => (
            <div className="dashboard-card" key={item._id}>

              <h3>
                {item.examId?.title || "Examination"}
              </h3>

              <p>
                Score: {item.score} / {item.examId?.totalMarks ?? "N/A"}
              </p>

              <p>
                Passing Marks: {item.examId?.passingMarks ?? "N/A"}
              </p>

              <h3>
                Result: {item.result?.toUpperCase()}
              </h3>

              <p>
                Submitted: {item.submittedAt
                  ? new Date(item.submittedAt).toLocaleString()
                  : "Not available"}
              </p>

            </div>
          ))}

        </div>

      </div>
    </div>
  );
}

export default Results;
