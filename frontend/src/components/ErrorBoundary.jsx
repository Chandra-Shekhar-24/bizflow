import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "#f1f5f9" }}>
          <div className="card" style={{ maxWidth: 480, padding: 32, textAlign: "center" }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Something went wrong</h2>
            <p style={{ color: "#64748b", marginBottom: 20, fontSize: 14 }}>
              An unexpected error occurred. Try reloading the page.
            </p>
            <p style={{ color: "#dc2626", fontSize: 12, marginBottom: 20, fontFamily: "monospace", background: "#fee2e2", padding: 8, borderRadius: 6 }}>
              {this.state.error?.message || "Unknown error"}
            </p>
            <button className="btn btn-primary" onClick={() => window.location.reload()}>
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}