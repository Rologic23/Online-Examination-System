
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import "../styles/Login.css";

function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("Logging in...");

    try {
      const endpoint =
        role === "student" ? "/auth/login" : "/admin/login";

      const response = await API.post(endpoint, {
        email,
        password
      });

      const loggedInUser =
        response.data.user || response.data.admin;

      if (!loggedInUser || loggedInUser.role !== role) {
        setMessage("Please select the correct login role.");
        return;
      }

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(loggedInUser));

      setMessage("Login successful!");

      navigate(
        role === "student"
          ? "/student-dashboard"
          : "/admin-dashboard"
      );

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Login failed"
      );
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Online Examination System</h1>
        <p>Login to continue</p>

        <div className="role-buttons">
          <button type="button" onClick={() => setRole("student")}>
            Student
          </button>

          <button type="button" onClick={() => setRole("admin")}>
            Admin
          </button>
        </div>

        <h2>{role === "student" ? "Student Login" : "Admin Login"}</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Login</button>
        </form>

        <p>{message}</p>

        <p>
          New Student? <Link to="/register">Register Here</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
