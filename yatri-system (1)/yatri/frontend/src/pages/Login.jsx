import PasswordInput from "../components/PasswordInput";
import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Mail, Lock } from "lucide-react";
import { useApp, homeFor } from "../context/AppContext";

export default function Login() {
  const { login, user } = useApp();
  const loc = useLocation();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={loc.state?.from || homeFor(user.role)} replace />;
  const submit = async (e) => { e.preventDefault(); setBusy(true); const r = await login(id, pw); setBusy(false); if (r.error) setErr(r.error); };
  return (
    <div className="x-auth"><div className="x-login-shell">
      <aside className="x-login-msg">
        <small>Digital Moksha Yatra</small>
        <h2>Welcome Back to<span>Your Sacred Journey</span></h2>
        <p>Your bookings, itineraries and blessings are waiting. Sign in and continue your pilgrimage across Nepal.</p>
      </aside>
      <div className="x-auth-card">
      <h1>Login</h1>
      <p>Sign in to manage bookings, itineraries and sacred offerings.</p>
      {err && <div className="x-err" role="alert">{err}</div>}
      <form onSubmit={submit}>
        <label className="x-field"><span><Mail size={12} /> Email or registered mobile</span><input value={id} onChange={(e) => setId(e.target.value)} placeholder="email or 98XXXXXXXX" required /></label>
        <label className="x-field"><span><Lock size={12} /> Password</span><PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Enter password" required /></label>
        <div className="x-row" style={{ justifyContent: "flex-end", marginBottom: 14 }}><Link className="x-link" to="/forgot-password">Forgot password?</Link></div>
        <button className="x-btn" style={{ width: "100%" }} disabled={busy}>{busy ? "Signing in…" : "Login"}</button>
      </form>
      <p style={{ textAlign: "center", marginTop: 18, marginBottom: 0 }}>New here? <Link className="x-link" to="/register">Create an account</Link></p>
      <p style={{ textAlign: "center", marginTop: 10, marginBottom: 0, fontSize: 12, opacity: 0.75 }}>Site managers, guides and admins log in here too, with the email and password they set up.</p>
      </div>
    </div></div>
  );
}
