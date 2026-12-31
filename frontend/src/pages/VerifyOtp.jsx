import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";

export default function VerifyOtp() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get("email") || "";

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const timerRef = useRef(null);
  const codeRef = useRef(null);

  useEffect(() => {
    if (!email) navigate("/register-shop", { replace: true });
  }, [email, navigate]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    timerRef.current = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [resendCooldown]);

  function persistSession(data) {
    localStorage.setItem("bizflow_token", data.token);
    localStorage.setItem(
      "bizflow_user",
      JSON.stringify({ username: data.username, role: data.role })
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from your email");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/auth/verify-otp", { email, code });
      persistSession(res.data);
      toast.success("Shop verified. Welcome to BizFlow!");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Verification failed");
      toast.error(err.message || "Verification failed");
      codeRef.current?.focus();
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError("");
    setResending(true);
    try {
      await api.post("/auth/resend-otp", { email });
      toast.success("New OTP sent. Check your email.");
      setResendCooldown(30);
      setCode("");
      codeRef.current?.focus();
    } catch (err) {
      setError(err.message || "Could not resend OTP");
      toast.error(err.message || "Could not resend OTP");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>
          Biz<span>Flow</span>
        </h1>
        <p className="subtitle">
          Verify your email
          <br />
          <span style={{ fontSize: 12 }}>{email}</span>
        </p>

        <div className="form-field" style={{ marginBottom: 14 }}>
          <label>6-digit OTP</label>
          <input
            ref={codeRef}
            className={`input ${error ? "input-error" : ""}`}
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="••••••"
            style={{ textAlign: "center", fontSize: 20, letterSpacing: 8 }}
            autoFocus
          />
        </div>

        {error && <div className="form-error" style={{ marginBottom: 10 }}>{error}</div>}

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: "100%", justifyContent: "center", marginTop: 6 }}
          disabled={loading}
        >
          {loading ? "Verifying..." : "Verify & Continue"}
        </button>

        <button
          type="button"
          className="btn"
          style={{ width: "100%", justifyContent: "center", marginTop: 10 }}
          onClick={handleResend}
          disabled={resending || resendCooldown > 0}
        >
          {resending
            ? "Sending..."
            : resendCooldown > 0
            ? `Resend OTP in ${resendCooldown}s`
            : "Resend OTP"}
        </button>

        <div style={{ textAlign: "center", marginTop: 16, fontSize: 13 }}>
          Wrong email?{" "}
          <Link to="/register-shop" style={{ color: "#2563eb", fontWeight: 600 }}>
            Register again
          </Link>
        </div>
      </form>
    </div>
  );
}