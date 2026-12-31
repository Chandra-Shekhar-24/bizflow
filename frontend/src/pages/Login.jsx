import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { login } from "../services/auth";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username.trim(), password);
      toast.success("Welcome to BizFlow");
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>
          Biz<span>Flow</span>
        </h1>
        <p className="subtitle">Turn business data into better decisions</p>

        <div className="form-field" style={{ marginBottom: 14 }}>
          <label>Username</label>
          <input
            className={"input" + (error ? " error" : "")}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
            autoComplete="username"
          />
        </div>

        <div className="form-field" style={{ marginBottom: 18 }}>
          <label>Password</label>
          <input
            type="password"
            className={"input" + (error ? " error" : "")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>

        {error && <div className="form-error">{error}</div>}

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: "100%", justifyContent: "center", marginTop: 10 }}
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <div style={{ textAlign: "center", marginTop: 16, fontSize: 13 }}>
          No account?{" "}
          <Link to="/register" style={{ color: "#2563eb", fontWeight: 600 }}>
            Register
          </Link>
        </div>

        <div style={{ textAlign: "center", marginTop: 8, fontSize: 13 }}>
          <Link to="/register-shop" style={{ color: "#2563eb", fontWeight: 600 }}>
            Register your shop →
          </Link>
        </div>
      </form>
    </div>
  );
}