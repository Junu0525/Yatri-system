import PasswordInput from "../components/PasswordInput";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function ForgotPassword() {
  const { sendOtp, resetPassword } = useApp();
  const [step, setStep] = useState(1);
  const [mail, setMail] = useState("");
  const [otp, setOtp] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [devCode, setDevCode] = useState("");
  const [busy, setBusy] = useState(false);
  const next = async (e) => {
    e.preventDefault(); setErr("");
    if (step === 1) {
      setBusy(true); const r = await sendOtp(mail, "reset"); setBusy(false);
      if (r.error) return setErr(r.error);
      setDevCode(r.devCode || ""); setStep(2);
    } else if (step === 2) {
      if (!/^\d{6}$/.test(otp.trim())) return setErr("Enter the 6-digit code from your email.");
      setStep(3);
    } else {
      if (pw.length < 8) return setErr("Use at least 8 characters.");
      setBusy(true); const r = await resetPassword(mail, otp.trim(), pw); setBusy(false);
      if (r.error) { setErr(r.error); if (/code/i.test(r.error)) setStep(2); return; }
      setStep(4);
    }
  };
  return (
    <div className="x-auth"><div className="x-auth-card">
      <h1>{step === 4 ? "Password updated" : "Reset your password"}</h1>
      <p>{step === 1 && "Enter your account email and we'll send a 6-digit code."}{step === 2 && (devCode ? `Email is not set up on this server yet. For local testing, your code is ${devCode}.` : `If an account exists for ${mail}, we sent a 6-digit code. Cannot find it? Check your spam folder.`)}{step === 3 && "Choose a new password."}{step === 4 && "You can now log in with your new password."}</p>
      {err && <div className="x-err" role="alert">{err}</div>}
      {step < 4 ? (
        <form onSubmit={next}>
          {step === 1 && <label className="x-field"><span>Email</span><input type="email" value={mail} onChange={(e) => setMail(e.target.value)} required /></label>}
          {step === 2 && <label className="x-field"><span>Verification code</span><input value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} inputMode="numeric" required /></label>}
          {step === 3 && <label className="x-field"><span>New password</span><PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} required /></label>}
          <button className="x-btn" style={{ width: "100%" }} disabled={busy}>{step === 1 ? "Send code" : step === 2 ? "Verify code" : "Update password"}</button>
        </form>
      ) : <Link className="x-btn" to="/login" style={{ width: "100%" }}>Go to login</Link>}
      {step < 4 && <p style={{ textAlign: "center", marginTop: 16, marginBottom: 0 }}><Link className="x-link" to="/login">Back to login</Link></p>}
    </div></div>
  );
}
