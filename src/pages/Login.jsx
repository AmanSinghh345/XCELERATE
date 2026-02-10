import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = (role) => {
    login(role);
    navigate("/");
  };

  return (
    <div className="login-page">
      <h1>CSIDC Land Monitoring System</h1>
      <p>Select role to login (Mock Authentication)</p>

      <div className="login-buttons">
        <button onClick={() => handleLogin("ADMIN")}>
          Login as Admin
        </button>

        <button onClick={() => handleLogin("OFFICER")}>
          Login as Officer
        </button>
      </div>
    </div>
  );
}
