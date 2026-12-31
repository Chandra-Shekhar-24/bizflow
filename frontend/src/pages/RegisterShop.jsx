import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";

const CATEGORIES = [
  { value: "kirana", label: "Kirana / Grocery" },
  { value: "electronics", label: "Electronics" },
  { value: "clothing", label: "Clothing" },
  { value: "pharmacy", label: "Pharmacy" },
  { value: "stationery", label: "Stationery" },
  { value: "other", label: "Other" },
];

export default function RegisterShop() {
  const navigate = useNavigate();
  const [shopName, setShopName] = useState("");
  const [shopCategory, setShopCategory] = useState("kirana");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const fe = {};
    if (!shopName.trim()) fe.shopName = "Shop name is required";
    if (!username.trim() || username.trim().length < 3)
      fe.username = "Username must be at least 3 characters";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) fe.email = "Enter a valid email";
    if (password.length < 6) fe.password = "Password must be at least 6 characters";
    if (password !== confirm) fe.confirm = "Passwords do not match";
    setFieldErrors(fe);
    return Object.keys(fe).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.post("/auth/register-shop", {
        shopName: shopName.trim(),
        shopCategory,
        username: username.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      toast.success(res.data?.message || "Shop registered. Check your email for the OTP.");
      navigate(`/verify-otp?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    } catch (err) {
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      setError(err.message || "Registration failed");
      toast.error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit} style={{ maxWidth: 420 }}>
        <h1>
          Biz<span>Flow</span>
        </h1>
        <p className="subtitle">Register your shop</p>

        <div className="form-field" style={{ marginBottom: 12 }}>
          <label>Shop Name</label>
          <input
            className={`input ${fieldErrors.shopName ? "input-error" : ""}`}
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            placeholder="e.g. Sharma Kirana"
            autoFocus
          />
          {fieldErrors.shopName && <span className="field-error">{fieldErrors.shopName}</span>}
        </div>

        <div className="form-field" style={{ marginBottom: 12 }}>
          <label>Shop Category</label>
          <select
            className="input"
            value={shopCategory}
            onChange={(e) => setShopCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field" style={{ marginBottom: 12 }}>
          <label>Owner Username</label>
          <input
            className={`input ${fieldErrors.username ? "input-error" : ""}`}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
          {fieldErrors.username && <span className="field-error">{fieldErrors.username}</span>}
        </div>

        <div className="form-field" style={{ marginBottom: 12 }}>
          <label>Email (OTP will be sent here)</label>
          <input
            type="email"
            className={`input ${fieldErrors.email ? "input-error" : ""}`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
        </div>

        <div className="form-field" style={{ marginBottom: 12 }}>
          <label>Password</label>
          <input
            type="password"
            className={`input ${fieldErrors.password ? "input-error" : ""}`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </div>

        <div className="form-field" style={{ marginBottom: 18 }}>
          <label>Confirm Password</label>
          <input
            type="password"
            className={`input ${fieldErrors.confirm ? "input-error" : ""}`}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
          />
          {fieldErrors.confirm && <span className="field-error">{fieldErrors.confirm}</span>}
        </div>

        {error && <div className="form-error" style={{ marginBottom: 10 }}>{error}</div>}

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: "100%", justifyContent: "center", marginTop: 6 }}
          disabled={loading}
        >
          {loading ? "Registering..." : "Register Shop & Send OTP"}
        </button>

        <div style={{ textAlign: "center", marginTop: 16, fontSize: 13 }}>
          Already registered?{" "}
          <Link to="/login" style={{ color: "#2563eb", fontWeight: 600 }}>
            Sign In
          </Link>
        </div>
      </form>
    </div>
  );
}