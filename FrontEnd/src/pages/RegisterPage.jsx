import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

function RegisterPage() {
  // from Inputs
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");

  // state from Django
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // when register form submitted
  const handleSubmit = async (e) => {
    e.preventDefault(); // stops page refresh
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/auth/register/",
        {
          username: username,
          email: email,
          password: password,
          phone: phone,
        }
      );

      setMessage(response.data.message || "Registered! Waiting for admin approval.");
      setUsername("");
      setEmail("");
      setPassword("");
      setPhone("");
    } catch (err) {
      if (err.response && err.response.data) {
        // Shows DRF validation errors like username already exists
        setError(JSON.stringify(err.response.data));
      } else {
        setError("Could not connect to server.");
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
          maxWidth: "430px",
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
            Create SkyBook Account
          </h2>
          <p
            style={{
              margin: "6px 0 0",
              fontSize: "14px",
              color: "#cbd5e1",
            }}
          >
            Register to start booking flights
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            gap: "14px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            <label
              htmlFor="reg-username"
              style={{
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
              }}
            >
              Username
            </label>
            <input
              id="reg-username"
              type="text"
              placeholder="Choose a username"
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

          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            <label
              htmlFor="reg-email"
              style={{
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
              }}
            >
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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

          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            <label
              htmlFor="reg-password"
              style={{
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
              }}
            >
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              placeholder="Create a password"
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

          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            <label
              htmlFor="reg-phone"
              style={{
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
              }}
            >
              Phone
            </label>
            <input
              id="reg-phone"
              type="number"
              placeholder="Enter phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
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

          {message && (
            <div
              role="status"
              style={{
                color: "#15803d",
                backgroundColor: "#f0fdf4",
                border: "1px solid #bbf7d0",
                borderRadius: "10px",
                padding: "10px 12px",
                fontSize: "13.5px",
                lineHeight: 1.45,
              }}
            >
              {message}
            </div>
          )}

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
                wordBreak: "break-word",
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
            {loading ? "Creating Account..." : "Create Account"}
          </button>

          <div
            style={{
              marginTop: "4px",
              textAlign: "center",
              fontSize: "13.5px",
              color: "#64748b",
            }}
          >
            Already have an account?{" "}
            <Link
              to="/login"
              style={{
                color: "#2563eb",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RegisterPage;