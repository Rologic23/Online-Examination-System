
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/Dashboard.css";

function AdminDashboard() {
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        totalStudents: 0,
        totalQuestions: 0,
        totalExams: 0,
        totalAttempts: 0
    });

    const [message, setMessage] = useState("");

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await API.get("/admin/statistics");
                setStats(response.data);
            } catch (error) {
                setMessage(
                    error.response?.data?.message ||
                    "Unable to load dashboard statistics"
                );
            }
        };

        fetchStats();
    }, []);

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <div className="dashboard-container">

            <header className="dashboard-header">
                <h2>Online Examination System - Admin</h2>
                <button onClick={logout}>Logout</button>
            </header>

            <div className="dashboard-content">

                <h1>Welcome, Admin!</h1>
                <p>Manage your examination system from here.</p>

                <h2>Dashboard Statistics</h2>

                {message && <p>{message}</p>}

                <div className="dashboard-cards">

                    <div className="dashboard-card">
                        <h3>Total Students</h3>
                        <h1>{stats.totalStudents}</h1>
                    </div>

                    <div className="dashboard-card">
                        <h3>Total Questions</h3>
                        <h1>{stats.totalQuestions}</h1>
                    </div>

                    <div className="dashboard-card">
                        <h3>Total Exams</h3>
                        <h1>{stats.totalExams}</h1>
                    </div>

                    <div className="dashboard-card">
                        <h3>Total Attempts</h3>
                        <h1>{stats.totalAttempts}</h1>
                    </div>

                </div>

                <h2>Admin Operations</h2>

                <div className="dashboard-cards">

                    <div className="dashboard-card">
                        <h3>Manage Questions</h3>
                        <p>Add, update and delete examination questions.</p>
                        <button onClick={() => navigate("/manage-questions")}>
                            Manage Questions
                        </button>
                    </div>

                    <div className="dashboard-card">
                        <h3>Manage Exams</h3>
                        <p>Create and publish examinations.</p>
                        <button onClick={() => navigate("/manage-exams")}>
                            Manage Exams
                        </button>
                    </div>

                    <div className="dashboard-card">
                        <h3>Students</h3>
                        <p>View registered student accounts.</p>
                        <button onClick={() => navigate("/view-students")}>
                            View Students
                        </button>
                    </div>

                    <div className="dashboard-card">
                        <h3>Examination Results</h3>
                        <p>View student scores and performance.</p>
                        <button onClick={() => navigate("/admin-results")}>
                            View Results
                        </button>
                    </div>

                </div>

            </div>
        </div>
    );
}

export default AdminDashboard;
