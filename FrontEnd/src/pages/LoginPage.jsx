import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/auth/login/",
        {
          username,
          password,
        }
      );

      const data = response.data;
      const role = data.user?.role || data.role;
      const resolvedUsername = data.user?.username || data.username || username;
      const userObj = data.user || { username: resolvedUsername, role };

      localStorage.setItem("access_token", data.access);
      if (data.refresh) {
        localStorage.setItem("refresh_token", data.refresh);
      }
      localStorage.setItem("user", JSON.stringify(userObj));
      localStorage.setItem("username", resolvedUsername);
      if (role) {
        localStorage.setItem("role", role);
      }

      if (role === "ADMIN") {
        navigate("/admin");
      } else {
        navigate("/user");
      }
    } catch (err) {
      console.error("Login error:", err);

      if (err.response) {
        const data = err.response.data;
        if (data?.Message) {
          setError(data.Message);
        } else if (data?.error) {
          setError(data.error);
        } else if (data?.detail) {
          setError(data.detail);
        } else {
          setError(JSON.stringify(data));
        }
      } else if (err.request) {
        setError("Could not connect to server. Check Django server and CORS.");
      } else {
        setError(err.message || "Unexpected error while logging in.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0b5ed7 0%, #0b5ed7 55%, #0b5ed7 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          backgroundColor: "#ffffff",
          borderRadius: "18px",
          boxShadow: "0 20px 45px rgba(15, 23, 42, 0.35)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #0f172a 0%, #1e40af 100%)",
            padding: "28px 24px",
            color: "#ffffff",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              margin: "0 auto 12px",
              borderRadius: "12px",
              backgroundColor: "rgba(255, 255, 255, 0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
            }}
          >
            ✈️
          </div>
          <h2 style={{ margin: 0, fontSize: "24px", fontWeight: 700 }}>
            SkyBook Sign In
          </h2>
          <p
            style={{
              margin: "6px 0 0",
              fontSize: "14px",
              color: "#cbd5e1",
            }}
          >
            Sign in to search flights or manage bookings
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label
              htmlFor="login-username"
              style={{
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
              }}
            >
              Username
            </label>
            <input
              id="login-username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={{
                padding: "11px 13px",
                fontSize: "15px",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                outline: "none",
                color: "#0f172a",
                backgroundColor: "#f8fafc",
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label
              htmlFor="login-password"
              style={{
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
              }}
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                padding: "11px 13px",
                fontSize: "15px",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                outline: "none",
                color: "#0f172a",
                backgroundColor: "#f8fafc",
              }}
            />
          </div>

          {error && (
            <div
              role="alert"
              style={{
                color: "#b91c1c",
                backgroundColor: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: "10px",
                padding: "10px 12px",
                fontSize: "13.5px",
                lineHeight: 1.45,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "4px",
              padding: "12px 16px",
              fontSize: "15px",
              fontWeight: 600,
              color: "#ffffff",
              background: loading
                ? "#93c5fd"
                : "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
              border: "none",
              borderRadius: "10px",
              cursor: loading ? "not-allowed" : "pointer",
              boxShadow: "0 6px 16px rgba(37, 99, 235, 0.3)",
            }}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <div
            style={{
              marginTop: "4px",
              textAlign: "center",
              fontSize: "13.5px",
              color: "#64748b",
            }}
          >
            New to SkyBook?{" "}
            <Link
              to="/register"
              style={{
                color: "#2563eb",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Create an account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;