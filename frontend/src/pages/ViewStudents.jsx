
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/Dashboard.css";

function ViewStudents() {
  const [students, setStudents] = useState([]);
  const [message, setMessage] = useState("Loading students...");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await API.get("/admin/students");
        setStudents(response.data);
        setMessage("");
      } catch (error) {
        setMessage(
          error.response?.data?.message || "Unable to load students"
        );
      }
    };

    fetchStudents();
  }, []);

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>Registered Students</h2>
        <button onClick={() => navigate("/admin-dashboard")}>
          Back
        </button>
      </header>

      <div className="dashboard-content">
        <h1>Student Management</h1>
        <p>View registered student information.</p>

        {message && <p>{message}</p>}

        <div className="dashboard-card">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
              </tr>
            </thead>

            <tbody>
              {students.map((student, index) => (
                <tr key={student._id}>
                  <td>{index + 1}</td>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ViewStudents;
