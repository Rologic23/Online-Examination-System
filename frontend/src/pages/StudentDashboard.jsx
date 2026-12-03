
import { useNavigate } from "react-router-dom";
import "../styles/Dashboard.css";

function StudentDashboard() {
  const navigate = useNavigate();

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>Online Examination System</h2>
        <button onClick={() => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  navigate("/login");
}}>
  Logout
</button>
      </header>

      <div className="dashboard-content">
        <h1>Welcome, Student!</h1>
        <p>Manage your examinations and check your results.</p>

        <div className="dashboard-cards">

          <div className="dashboard-card">
            <h3>Available Exams</h3>
            <p>View and attend examinations.</p>
            <button onClick={() => navigate("/available-exams")}>
              View Exams
            </button>
          </div>

          <div className="dashboard-card">
            <h3>My Results</h3>
            <p>Check your examination scores.</p>
            <button onClick={() => navigate("/results")}>
              View Results
            </button>
          </div>

          <div className="dashboard-card">
            <h3>My Profile</h3>
            <p>View your student account details.</p>
            <button onClick={() => alert("Profile feature will be added later.")}>
              My Profile
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;
