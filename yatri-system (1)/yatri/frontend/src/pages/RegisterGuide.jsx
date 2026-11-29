import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { Field } from "../components/ui";
import FileUpload from "../components/FileUpload";

export default function RegisterGuide() {
  const [f, setF] = useState({ name: "", kind: "Vedic Purohit", place: "", email: "", phone: "", langs: "", docs: "", about: "", files: [] });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => { e.preventDefault(); setErr(""); try { await api("/applications/guide", { method: "POST", body: f }); setSent(true); } catch (x) { setErr(x.message); } };
  return (
    <div className="x-page"><div className="x-wrap" style={{ maxWidth: 720 }}>
      <p style={{ fontSize: 12 }}><Link to="/guides">Guides</Link> / Register</p>
      <h1>Register as a Certified Guide</h1>
      <p className="x-lead" style={{ marginBottom: 20 }}>Priests, lamas, scholars and mountain escorts can apply. Our verification team checks Guthi registration and credentials before your profile goes live.</p>
      {sent ? <div className="x-ok">Application received. We will review your documents and contact you at {f.email}. <Link className="x-link" to="/guides">Back to guides</Link></div> : (
        <form className="x-card" onSubmit={submit}>
          {err && <div className="x-err" role="alert">{err}</div>}
          <div className="x-grid g2"><Field label="Full name"><input required value={f.name} onChange={up("name")} /></Field>
            <Field label="Guide type"><select value={f.kind} onChange={up("kind")}>{["Vedic Purohit", "Monastic Lama", "Mountain Escort", "Scholar", "Spiritual Guide"].map((o) => <option key={o}>{o}</option>)}</select></Field></div>
          <div className="x-grid g2"><Field label="Home shrine / region"><input required value={f.place} onChange={up("place")} placeholder="e.g. Muktinath, Mustang" /></Field>
            <Field label="Languages"><input required value={f.langs} onChange={up("langs")} placeholder="Nepali, Hindi, English" /></Field></div>
          <div className="x-grid g2"><Field label="Email"><input type="email" required value={f.email} onChange={up("email")} /></Field><Field label="Mobile"><input required value={f.phone} onChange={up("phone")} /></Field></div>
          <Field label="Credentials / registration" hint="Guthi ID, monastery certificate, trekking license, etc."><input value={f.docs} onChange={up("docs")} /></Field>
          <FileUpload onChange={(files) => setF((p) => ({ ...p, files }))} />
          <Field label="About your lineage and services"><textarea rows={4} value={f.about} onChange={up("about")} /></Field>
          <button className="x-btn">Submit application</button>
        </form>)}
    </div></div>
  );
}
