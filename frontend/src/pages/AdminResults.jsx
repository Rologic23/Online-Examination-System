
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/Dashboard.css";

function AdminResults() {
    const [results, setResults] = useState([]);
    const [message, setMessage] = useState("Loading results...");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const response = await API.get("/admin/results");

                setResults(response.data.results || []);
                setMessage("");
            } catch (error) {
                setMessage(
                    error.response?.data?.message ||
                    "Unable to load results"
                );
            }
        };

        fetchResults();
    }, []);

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h2>Examination Results</h2>
                <button onClick={() => navigate("/admin-dashboard")}>
                    Back
                </button>
            </header>

            <div className="dashboard-content">
                <h1>Student Performance</h1>
                <p>View examination scores and results.</p>

                {message && <p>{message}</p>}

                <div className="dashboard-card">
                    <table>
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Email</th>
                                <th>Examination</th>
                                <th>Score</th>
                                <th>Result</th>
                            </tr>
                        </thead>

                        <tbody>
                            {results.map(item => (
                                <tr key={item._id}>
                                    <td>{item.studentId?.name || "N/A"}</td>
                                    <td>{item.studentId?.email || "N/A"}</td>
                                    <td>{item.examId?.title || "N/A"}</td>
                                    <td>
                                        {item.score} / {item.examId?.totalMarks}
                                    </td>
                                    <td>{item.result}</td>
                                </tr>
                            ))}

                            {!message && results.length === 0 && (
                                <tr>
                                    <td colSpan="5">No examination results found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default AdminResults;
