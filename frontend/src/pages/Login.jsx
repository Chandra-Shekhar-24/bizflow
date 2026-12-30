import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { login } from "../services/auth";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      login(username.trim(), password);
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
            placeholder="demo"
            autoFocus
          />
        </div>

        <div className="form-field" style={{ marginBottom: 18 }}>
          <label>Password</label>
          <input
            type="password"
            className={"input" + (error ? " error" : "")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="demo123"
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

        <div className="login-hint">
          Demo credentials: <b>demo</b> / <b>demo123</b>
        </div>
      </form>
    </div>
  );
}