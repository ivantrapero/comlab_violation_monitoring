import { useState, useEffect, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../styles/Login.css";
import { Eye, EyeOff, Moon, Sun } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { authenticated, setAuthenticated, profile, darkMode, setDarkMode } = useContext(AuthContext);

  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [authenticated, navigate]);

  const handleLogin = () => {
    const currentUsername = profile?.username || "admin";
    const savedPassword = localStorage.getItem("admin_password") || "admin123";
    const defaultUsername = "admin";
    const defaultPassword = "admin123";

    const usernameMatches =
      username === currentUsername || username === defaultUsername;
    const passwordMatches =
      password === savedPassword || password === defaultPassword;

    if (usernameMatches && passwordMatches) {
      setAuthenticated(true);
      setError("");

      if (rememberMe) {
        localStorage.setItem("authenticated", "true");
        sessionStorage.removeItem("authenticated");
      } else {
        sessionStorage.setItem("authenticated", "true");
        localStorage.removeItem("authenticated");
      }

      const from = location.state?.from?.pathname || "/dashboard";
      navigate(from, { replace: true });
    } else {
      setError("Invalid username or password.");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="login-page">
      <div className="background"></div>

      <button
        type="button"
        className="login-floating-rules"
        onClick={() => navigate("/rules?present=true")}
      >
        Rules & Regulations
      </button>

      <div className="login-wrapper">
        {/* LEFT PANEL */}

        <div className="left-panel">
          <h1 className="login-title">CMLB</h1>

          <h2>
            Computer Laboratory Rules &
            <br />
            Violation Management System
          </h2>

          <p>
            A centralized platform for monitoring student laboratory
            violations, maintaining discipline, and generating reports
            efficiently.
          </p>
        </div>

        {/* RIGHT PANEL */}

        <div className="login-right-column">
          <div className="login-card">
            <div className="login-theme-toggle-row">
              <button
                type="button"
                className="login-theme-toggle"
                onClick={() => setDarkMode(!darkMode)}
                aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>

            <h3>Welcome Back</h3>

            <span>Please login to continue</span>

            {/* Username */}

            <div className="input-group">
              <label>Username</label>

              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>

            {/* Password */}

            <div className="input-group">
              <label>Password</label>

              <div className="login-password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={handleKeyDown}
                />

                <button
                  type="button"
                  className="login-eye-button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Remember */}

            <div className="login-options">
              <label>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember Me
              </label>

              <a href="#">Forgot Password?</a>
            </div>

            {error && <div className="login-error">{error}</div>}

            {/* Login */}

            <button className="login-btn" onClick={handleLogin}>
              LOGIN
            </button>

            <div className="footer">
              © 2026 Computer Laboratory
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;