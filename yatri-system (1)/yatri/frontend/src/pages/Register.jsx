import PasswordInput from "../components/PasswordInput";
import FileUpload from "../components/FileUpload";
import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useApp, homeFor } from "../context/AppContext";
import { api } from "../api";

const GUIDE_KINDS = ["Vedic Purohit", "Monastic Lama", "Mountain Escort", "Scholar", "Spiritual Guide"];

const TITLES = {
  pilgrim: ["Create Your Account", "Join Nepal's pilgrimage community."],
  manager: ["Create Your Site Manager Account", "Sign up first. After you log in, add your temple's details from your dashboard, and an admin will verify them."],
  guide: ["Register as a Certified Guide", "Priests, lamas, scholars and mountain escorts can apply. Our verification team checks Guthi registration and credentials before your guide profile goes live."],
};

export default function Register() {
  const { register, sendOtp, user, toast } = useApp();
  const [params] = useSearchParams();
  const t = params.get("type");
  const [type, setType] = useState(t === "manager" ? "manager" : t === "guide" ? "guide" : "pilgrim");
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", confirm: "", agree: false });
  const [g, setG] = useState({ kind: "Vedic Purohit", place: "", langs: "", docs: "", about: "", files: [], fileList: [] });
  const [err, setErr] = useState("");
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState("");
  const [devCode, setDevCode] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const up = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const upg = (k) => (e) => setG({ ...g, [k]: e.target.value });
  const pick = (v) => { setType(v); setErr(""); setStep(1); };

  const submit = async (e) => {
    e.preventDefault();
    if (f.password.length < 8) return setErr("Password must be at least 8 characters.");
    if (f.password !== f.confirm) return setErr("Passwords do not match.");
    if (!f.agree) return setErr("Please accept the Terms and Privacy Policy.");
    setErr(""); setBusy(true);
    const r = await sendOtp(f.email, "register");
    setBusy(false);
    if (r.error) return setErr(r.error);
    setDevCode(r.devCode || ""); setOtp(""); setStep(2);
  };

  const resend = async () => {
    setErr(""); setNote(""); setBusy(true);
    const r = await sendOtp(f.email, "register");
    setBusy(false);
    if (r.error) return setErr(r.error);
    setDevCode(r.devCode || ""); setOtp(""); setNote("A new code is on its way.");
  };

  const verify = async (e) => {
    e.preventDefault(); setErr(""); setBusy(true);
    // Managers: keep their registration details so the dashboard form is pre-filled.
    if (type === "manager") sessionStorage.setItem("mgrPrefill", JSON.stringify({ reg: g.docs, fileList: g.fileList }));
    const r = await register({ name: f.name, email: f.email, phone: f.phone, password: f.password, otp, ...(type === "manager" && { role: "manager" }) });
    if (r.error) {
      if (type === "manager") sessionStorage.removeItem("mgrPrefill");
      setBusy(false);
      return setErr(r.error);
    }
    if (type === "guide") {
      try {
        await api("/applications/guide", { method: "POST", body: { name: f.name, email: f.email, phone: f.phone, kind: g.kind, place: g.place, langs: g.langs, docs: g.docs, about: g.about, files: g.files } });
        toast("Guide application submitted. We will verify your documents and notify you.");
      } catch (x) {
        toast(x.message || "Account created, but the guide application failed. Please apply again.");
      }
    }
    setBusy(false);
  };

  const [title, sub] = TITLES[type];
  const needsDocs = type === "guide" || type === "manager";

  return (
    <div className="x-auth"><div className="x-auth-card">
      <h1>{title}</h1>
      <p>{sub}</p>
      {err && <div className="x-err" role="alert">{err}</div>}

      {step === 2 ? (
        <form onSubmit={verify}>
          {devCode
            ? <><p>Email is not set up on this server yet, so the code could not be emailed. For local testing, use this code:</p><div className="x-demo"><b style={{ fontSize: 20, letterSpacing: 4 }}>{devCode}</b></div></>
            : <p>We sent a 6-digit code to <b>{f.email}</b>. It expires in 10 minutes. Cannot find it? Check your spam folder.</p>}
          {note && <p role="status" style={{ fontSize: 13, color: "#1d6b35" }}>{note}</p>}
          <label className="x-field"><span>Verification code</span><input value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} inputMode="numeric" required /></label>
          <button className="x-btn" style={{ width: "100%" }} disabled={busy}>{busy ? "Please wait…" : type === "guide" ? "Verify & submit application" : "Verify & create account"}</button>
          <p style={{ textAlign: "center", marginTop: 14, marginBottom: 0 }}><button type="button" className="x-link" onClick={resend} disabled={busy}>Resend code</button> · <button type="button" className="x-link" onClick={() => { setStep(1); setErr(""); setNote(""); }}>Change email</button></p>
        </form>
      ) : <>
        <div className="x-tabs" role="tablist" aria-label="Account type">
          <button type="button" className={type === "pilgrim" ? "on" : ""} role="tab" aria-selected={type === "pilgrim"} onClick={() => pick("pilgrim")}>Pilgrim</button>
          <button type="button" className={type === "manager" ? "on" : ""} role="tab" aria-selected={type === "manager"} onClick={() => pick("manager")}>Site Manager</button>
          <button type="button" className={type === "guide" ? "on" : ""} role="tab" aria-selected={type === "guide"} onClick={() => pick("guide")}>Guide</button>
        </div>

        <form onSubmit={submit}>
          <label className="x-field"><span>Full name</span><input value={f.name} onChange={up("name")} required /></label>

          {type === "guide" && <>
            <label className="x-field"><span>Guide type</span>
              <select value={g.kind} onChange={upg("kind")}>{GUIDE_KINDS.map((o) => <option key={o}>{o}</option>)}</select>
            </label>
            <label className="x-field"><span>Home shrine / region</span><input required value={g.place} onChange={upg("place")} placeholder="e.g. Muktinath, Mustang" /></label>
            <label className="x-field"><span>Languages</span><input required value={g.langs} onChange={upg("langs")} placeholder="Nepali, Hindi, English" /></label>
          </>}

          <label className="x-field"><span>Email</span><input type="email" value={f.email} onChange={up("email")} required /></label>
          <label className="x-field"><span>Mobile</span><input value={f.phone} onChange={up("phone")} placeholder="98XXXXXXXX" required /></label>
          <label className="x-field"><span>Password</span><PasswordInput value={f.password} onChange={up("password")} required /></label>
          <label className="x-field"><span>Confirm password</span><PasswordInput value={f.confirm} onChange={up("confirm")} required /></label>

          {needsDocs && <>
            <label className="x-field"><span>Credentials / registration</span><input value={g.docs} onChange={upg("docs")} /></label>
            <FileUpload onChange={(files, fileList) => setG((p) => ({ ...p, files, fileList }))} />
          </>}

          {type === "guide" && (
            <label className="x-field"><span>About your lineage and services</span><textarea rows={4} value={g.about} onChange={upg("about")} /></label>
          )}

          <label className="x-row" style={{ fontSize: 13, marginBottom: 14 }}><input type="checkbox" checked={f.agree} onChange={up("agree")} /> I agree to the <Link className="x-link" to="/terms">Terms</Link> and <Link className="x-link" to="/privacy">Privacy Policy</Link></label>
          <button className="x-btn" style={{ width: "100%" }} disabled={busy}>{busy ? "Sending code…" : type === "guide" ? "Apply as guide" : "Create account"}</button>
        </form>
      </>}

      <p style={{ textAlign: "center", marginTop: 16, marginBottom: 0 }}>Already registered? <Link className="x-link" to="/login">Login</Link></p>
    </div></div>
  );
}