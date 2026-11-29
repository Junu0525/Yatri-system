import { useEffect, useState } from "react";
import { useApp } from "../../context/AppContext";
import { api } from "../../api";
import { PageHead, Card, Field, Badge } from "../../components/ui";
import FileUpload from "../../components/FileUpload";

const provinces = ["Koshi", "Madhesh", "Bagmati", "Gandaki", "Lumbini", "Karnali", "Sudurpashchim"];
const traditions = ["Hindu", "Buddhist", "Kirat", "Other"];

// Registration details typed on the Register page (Site Manager tab).
const readPrefill = () => { try { return JSON.parse(sessionStorage.getItem("mgrPrefill") || "null") || {}; } catch { return {}; } };

// Shown on the Site Manager dashboard until an admin approves the manager's site.
export default function ManagerApply() {
  const { user } = useApp();
  const [pre] = useState(readPrefill);
  const [app, setApp] = useState(undefined); // undefined = loading, null = never applied
  const [f, setF] = useState({ name: "", tradition: "Hindu", province: "Bagmati", district: "", manager: user.name || "", phone: user.phone || "", reg: pre.reg || "", about: "", agree: false, files: (pre.fileList || []).map((x) => x.id) });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let off = false;
    api("/applications/site/mine").then((a) => { if (!off) setApp(a); }).catch(() => { if (!off) setApp(null); });
    return () => { off = true; };
  }, []);

  const up = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      await api("/applications/site", { method: "POST", body: f });
      sessionStorage.removeItem("mgrPrefill");
      setApp(await api("/applications/site/mine"));
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };

  if (app === undefined) return <div className="x-empty">Loading…</div>;

  if (app?.status === "Pending") return <>
    <PageHead title="List Your Site" sub="Your application is with our team" />
    <Card title={<>Application {app.id} <Badge>Pending</Badge></>}>
      <p style={{ marginTop: 0 }}>We received the details for <b>{app.name}</b>. An admin will verify your registration, and we will email <b>{user.email}</b> as soon as it is decided.</p>
      <p style={{ marginBottom: 0, color: "#766d66", fontSize: 13 }}>Once approved, come back here and your Site Manager tools (services, bookings, availability and more) will open.</p>
    </Card>
  </>;

  if (app?.status === "Approved") return <>
    <PageHead title="List Your Site" sub="Your site has been approved" />
    <Card title={<>{app.name} <Badge>Approved</Badge></>}>
      <p style={{ margin: "0 0 16px" }}>Your site is now listed on the platform. Open your dashboard to set up services, prices and availability.</p>
      <button className="x-btn" onClick={() => window.location.assign("/manager")}>Open my Site Manager dashboard</button>
    </Card>
  </>;

  return <>
    <PageHead title="List Your Temple, Monastery or Shrine" sub="Committees and trusts can apply to appear on the platform. An admin verifies your registration before the listing goes live." />
    {app?.status === "Rejected" && <div className="x-err" role="alert">Your last application for <b>{app.name}</b> could not be verified. Please check your registration details and apply again.</div>}
    <Card>
      <form onSubmit={submit} style={{ maxWidth: 720 }}>
        {err && <div className="x-err" role="alert">{err}</div>}
        <div className="x-grid g2">
          <Field label="Site name"><input required value={f.name} onChange={up("name")} /></Field>
          <Field label="Tradition"><select value={f.tradition} onChange={up("tradition")}>{traditions.map((o) => <option key={o}>{o}</option>)}</select></Field>
        </div>
        <div className="x-grid g2">
          <Field label="Province"><select value={f.province} onChange={up("province")}>{provinces.map((o) => <option key={o}>{o}</option>)}</select></Field>
          <Field label="District"><input required value={f.district} onChange={up("district")} /></Field>
        </div>
        <div className="x-grid g2">
          <Field label="Manager / contact person"><input required value={f.manager} onChange={up("manager")} /></Field>
          <Field label="Registration no." hint="Guthi, trust or committee registration"><input required value={f.reg} onChange={up("reg")} /></Field>
        </div>
        <div className="x-grid g2">
          <Field label="Email" hint="The email of your account"><input value={user.email} disabled readOnly /></Field>
          <Field label="Mobile"><input required value={f.phone} onChange={up("phone")} /></Field>
        </div>
        <Field label="About the site and services you offer"><textarea rows={4} value={f.about} onChange={up("about")} /></Field>
        <FileUpload initial={pre.fileList || []} label="Registration certificate and any approval letters (JPG, PNG or PDF, up to 5 MB each)" onChange={(files) => setF((p) => ({ ...p, files }))} />
        <label className="x-row" style={{ fontSize: 13, marginBottom: 14 }}><input type="checkbox" required checked={f.agree} onChange={up("agree")} /> I am authorised to apply for this site and accept the <a className="x-link" href="/terms" target="_blank" rel="noreferrer">Terms</a>.</label>
        <button className="x-btn" disabled={busy}>{busy ? "Submitting…" : "Submit application"}</button>
      </form>
    </Card>
  </>;
}