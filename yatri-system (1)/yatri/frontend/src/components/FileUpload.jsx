import { useState } from "react";
import { uploadFile } from "../api";

export default function FileUpload({ onChange, initial = [], max = 5, label = "Attach documents (JPG, PNG or PDF, up to 5 MB each)" }) {
  const [files, setFiles] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const push = (list) => { setFiles(list); onChange(list.map((f) => f.id), list); };
  const pick = async (e) => {
    const chosen = [...e.target.files].slice(0, max - files.length); e.target.value = "";
    if (!chosen.length) return;
    setBusy(true); setErr("");
    let next = files;
    for (const f of chosen) {
      try { next = [...next, await uploadFile(f)]; } catch (x) { setErr(`${f.name}: ${x.message}`); }
    }
    push(next); setBusy(false);
  };
  return (
    <div className="x-field">
      <span>{label}</span>
      {files.length < max && <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple onChange={pick} disabled={busy} />}
      {busy && <small>Uploading…</small>}
      {err && <div className="x-err" role="alert">{err}</div>}
      {files.map((f) => (
        <div key={f.id} className="x-row" style={{ justifyContent: "space-between", fontSize: 13 }}>
          <span>{f.name} · {Math.max(1, Math.round(f.size / 1024))} KB</span>
          <button type="button" className="x-btn ghost sm" onClick={() => push(files.filter((x) => x.id !== f.id))}>Remove</button>
        </div>
      ))}
    </div>
  );
}