import PasswordInput from "../../components/PasswordInput";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { PageHead, Card, Field } from "../../components/ui";
import { api } from "../../api";

export default function Account() {
  const { user, run, refreshUser, logout } = useApp();
  const nav = useNavigate();
  const [f, setF] = useState({ name: user.name, phone: user.phone || "" });
  const [pw, setPw] = useState({ cur: "", next: "", again: "" });
  const [err, setErr] = useState("");

  const save = (e) => { e.preventDefault(); run(async () => { await api("/auth/me", { method: "PATCH", body: f }); await refreshUser(); }, "Account updated"); };

  const changePw = async (e) => {
    e.preventDefault();
    if (pw.next.length < 8) return setErr("Use at least 8 characters.");
    if (pw.next !== pw.again) return setErr("New passwords do not match.");
    setErr("");
    const ok = await run(() => api("/auth/change-password", { method: "POST", body: { current: pw.cur, password: pw.next } }), "Password changed");
    if (ok) setPw({ cur: "", next: "", again: "" });
  };

  const del = async () => {
    if (!window.confirm("Delete your account? Your personal details are erased and you will no longer be able to log in. Booking and payment records are kept for accounting. This cannot be undone.")) return;
    const password = window.prompt("Enter your password to confirm:");
    if (!password) return;
    const ok = await run(() => api("/auth/me", { method: "DELETE", body: { password } }), "Account deleted");
    if (ok) { logout(); nav("/"); }
  };

  return <>
    <PageHead title="Account" sub={user.email} />
    <div className="x-grid g2">
      <Card title="Personal details"><form onSubmit={save}>
        <Field label="Full name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></Field>
        <Field label="Mobile"><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <button className="x-btn">Save changes</button></form></Card>

      <Card title="Change password"><form onSubmit={changePw}>{err && <div className="x-err">{err}</div>}
        <Field label="Current password"><PasswordInput value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} required /></Field>
        <Field label="New password"><PasswordInput value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required /></Field>
        <Field label="Confirm new password"><PasswordInput value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} required /></Field>
        <button className="x-btn">Update password</button></form></Card>
    </div>

    {user.role !== "admin" && (
      <div style={{ marginTop: 20 }}>
        <Card title="Delete account">
          <p style={{ fontSize: 14, marginTop: 0 }}>This permanently erases your personal details and closes your login. It cannot be undone.</p>
          <button className="x-btn danger" onClick={del}>Delete my account</button>
        </Card>
      </div>
    )}
  </>;
}