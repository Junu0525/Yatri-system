import { useEffect, useState } from "react";
import { Users, Building2, CalendarCheck, Wallet } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { siteList, siteName, money } from "../../data/mock";
import { PageHead, StatCard, Card, Table, Badge, Tabs, Field, Bars, Modal } from "../../components/ui";
import { api, openPrivateFile } from "../../api";

const useAdmin = () => useApp();
const FilesCell = ({ a }) => (a.files || []).length
  ? <div className="x-row" style={{ flexWrap: "wrap" }}>{a.files.map((f) => <button key={f.id} className="x-btn ghost sm" onClick={() => openPrivateFile(f.url).catch((e) => window.alert(e.message))}>{f.name}</button>)}</div>
  : "—";
const revenue = (l) => l.filter((b) => ["Confirmed", "Completed"].includes(b.status)).reduce((s, b) => s + b.amount, 0);

export function AdminHome() {
  const { db } = useAdmin();
  const st = ["Pending", "Confirmed", "Completed", "Cancelled", "Rejected"].map((l) => ({ l, v: db.bookings.filter((b) => b.status === l).length }));
  return <>
    <PageHead title="Admin Overview" sub="Platform health at a glance." />
    <div className="x-grid g4" style={{ marginBottom: 20 }}>
      <StatCard icon={Users} label="Users" value={db.users.length} /><StatCard icon={Building2} label="Listed sites" value={db.content.sites.length} />
      <StatCard icon={CalendarCheck} label="Bookings" value={db.bookings.length} /><StatCard icon={Wallet} label="Revenue" value={money(revenue(db.bookings))} />
    </div>
    <div className="x-grid g2">
      <Card title="Bookings by status"><Bars data={st} /></Card>
      <Card title="Queues needing action"><div className="x-list">
        {[["Site approvals", db.siteApps.filter((s) => s.status === "Pending").length], ["Guide verifications", db.guideApps.filter((s) => s.status === "Pending").length], ["Open reports", db.reports.filter((s) => s.status === "Open").length]].map(([l, n]) => <div className="x-item" key={l}><div className="grow"><strong>{l}</strong></div><Badge>{n ? "Pending" : "Resolved"}</Badge><b>{n}</b></div>)}</div></Card>
    </div>
  </>;
}

export function AdminUsers() {
  const { db, run, refresh, user } = useAdmin();
  const [q, setQ] = useState(""); const [role, setRole] = useState("All");
  const [edit, setEdit] = useState(null);
  const rows = db.users.filter((u) => (role === "All" || u.role === role) && `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()));
  const saveRole = (e) => {
    e.preventDefault();
    run(async () => {
      await api(`/admin/users/${edit.user.id}/role`, { method: "PATCH", body: { role: edit.role, siteId: edit.role === "manager" ? edit.siteId : undefined } });
      setEdit(null); await refresh("users", "audit");
    }, "Role updated");
  };
  const flip = (u) => { const status = u.status === "Active" ? "Suspended" : "Active"; run(async () => { await api(`/admin/users/${u.id}/status`, { method: "PATCH", body: { status } }); await refresh("users", "audit"); }, `User ${status.toLowerCase()}`); };
  return <>
    <PageHead title="Users" sub={`${db.users.length} registered accounts`} />
    <div className="x-row" style={{ marginBottom: 14 }}><input className="x-input" style={{ maxWidth: 280 }} placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
      <Tabs tabs={["All", "pilgrim", "manager", "guide", "admin"]} value={role} onChange={setRole} /></div>
    <Card><Table rows={rows} cols={[{ h: "Name", k: "name" }, { h: "Email", k: "email" }, { h: "Role", k: "role" }, { h: "Joined", k: "joined" }, { h: "Status", r: (u) => <Badge>{u.status}</Badge> },
      { h: "", r: (u) => u.id === user.id ? <small>You</small> : <div className="x-row"><button className="x-btn ghost sm" onClick={() => setEdit({ user: u, role: u.role, siteId: u.siteId || siteList[0]?.id || "" })}>Change role</button><button className={`x-btn sm ${u.status === "Active" ? "danger" : "ghost"}`} onClick={() => flip(u)}>{u.status === "Active" ? "Suspend" : "Reactivate"}</button></div> }]} /></Card>
    {edit && <Modal title={`Change role: ${edit.user.name}`} onClose={() => setEdit(null)}>
      <form onSubmit={saveRole}>
        <Field label="Role"><select value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value })}>{["pilgrim", "manager", "guide", "admin"].map((r) => <option key={r} value={r}>{r}</option>)}</select></Field>
        {edit.role === "manager" && <Field label="Temple they manage"><select value={edit.siteId} onChange={(e) => setEdit({ ...edit, siteId: e.target.value })}>{siteList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>}
        {edit.role === "admin" && <p className="x-lead" style={{ fontSize: 13 }}>Admins can see every booking, user and document. Only give this role to people you trust.</p>}
        <button className="x-btn" disabled={edit.role === edit.user.role && edit.role !== "manager"}>Save role</button>
      </form></Modal>}
  </>;
}

function Queue({ title, sub, keyName, cols, noun }) {
  const { db, run, refresh } = useAdmin();
  const path = keyName === "siteApps" ? "site-applications" : "guide-applications";
  const decide = (r, status) => run(async () => {
    await api(`/admin/${path}/${r.id}`, { method: "PATCH", body: { status } });
    await refresh(keyName, "audit", "users", "sites", "services");
  }, `${noun} ${status.toLowerCase()}`);
  return <>
    <PageHead title={title} sub={sub} />
    <Card><Table rows={db[keyName]} cols={[...cols, { h: "Status", r: (r) => <Badge>{r.status}</Badge> },
      { h: "", r: (r) => r.status === "Pending" ? <div className="x-row"><button className="x-btn sm" onClick={() => decide(r, "Approved")}>Approve</button><button className="x-btn danger sm" onClick={() => decide(r, "Rejected")}>Reject</button></div> : <span style={{ color: "#766d66", fontSize: 12 }}>Decided</span> }]} /></Card>
  </>;
}
export const AdminSites = () => <Queue title="Site Approvals" sub="Verify new site managers before listings go live." keyName="siteApps" noun="site" cols={[{ h: "Site", k: "name" }, { h: "Manager", k: "manager" }, { h: "Location", k: "location" }, { h: "Submitted", k: "submitted" }, { h: "Files", r: (a) => <FilesCell a={a} /> }]} />;
export const AdminGuides = () => <Queue title="Guide & Priest Verification" sub="Check credentials before a profile is published." keyName="guideApps" noun="guide" cols={[{ h: "Name", k: "name" }, { h: "Type", k: "kind" }, { h: "Region", k: "place" }, { h: "Documents", k: "docs" }, { h: "Files", r: (a) => <FilesCell a={a} /> }]} />;

export function AdminBookings() {
  const { db, run, refresh } = useAdmin();
  const refunds = db.adminRefunds;
  const sendRefund = (r) => {
    const ref = window.prompt(`Send ${money(r.amount)} back to ${r.pilgrim} from the ${r.gateway || "payment"} dashboard first. Then enter the gateway's refund reference:`);
    if (ref && ref.trim()) run(async () => { await api(`/admin/refunds/${r.bookingId}`, { method: "PATCH", body: { reference: ref.trim() } }); await refresh("adminRefunds", "bookings", "audit"); }, "Refund recorded");
  };
  const [tab, setTab] = useState("All");
  const rows = db.bookings.filter((b) => tab === "All" || b.status === tab);
  return <>
    <PageHead title="Bookings & Payments" sub={`Total processed: ${money(revenue(db.bookings))}`} />
    <Tabs tabs={["All", "Pending", "Confirmed", "Completed", "Cancelled", "Rejected"]} value={tab} onChange={setTab} />
    <Card><Table rows={rows} cols={[{ h: "ID", k: "id" }, { h: "Pilgrim", r: (b) => b.pilgrim || b.email }, { h: "Site", r: (b) => siteName(b.siteId) }, { h: "Service", k: "service" }, { h: "Date", k: "date" }, { h: "Payment", r: (b) => `${b.payment || "—"} · ${b.paymentStatus}` }, { h: "Amount", r: (b) => money(b.amount) }, { h: "Status", r: (b) => <Badge>{b.status}</Badge> }]} /></Card>
    <div style={{ marginTop: 16 }}><Card title={`Refunds${refunds.some((r) => r.status === "Pending") ? ` (${refunds.filter((r) => r.status === "Pending").length} waiting)` : ""}`}>
      <Table rows={refunds} empty="No refunds. A refund appears here when a paid booking is cancelled or rejected." cols={[{ h: "Booking", k: "bookingId" }, { h: "Pilgrim", k: "pilgrim" }, { h: "Gateway", r: (r) => r.gateway || "—" }, { h: "Paid", r: (r) => money(r.paid) }, { h: "Refund", r: (r) => money(r.amount) }, { h: "Status", r: (r) => <Badge>{r.status}</Badge> }, { h: "Reference", r: (r) => r.reference || "—" },
        { h: "", r: (r) => r.status === "Pending" ? <button className="x-btn sm" onClick={() => sendRefund(r)}>Mark refunded</button> : null }]} /></Card></div>
  </>;
}

export function AdminModeration() {
  const { db, run, refresh } = useAdmin();
  const act = (r, status) => run(async () => { await api(`/admin/reports/${r.id}`, { method: "PATCH", body: { status } }); await refresh("reports", "audit"); }, `Report ${status.toLowerCase()}`);
  return <>
    <PageHead title="Community Moderation" sub="Review reported posts and comments." />
    <Card><Table rows={db.reports} cols={[{ h: "Reported item", k: "target" }, { h: "Reason", k: "reason" }, { h: "Reported by", k: "reporter" }, { h: "Status", r: (r) => <Badge>{r.status}</Badge> },
      { h: "", r: (r) => r.status === "Open" ? <div className="x-row"><button className="x-btn danger sm" onClick={() => act(r, "Removed")}>Remove content</button><button className="x-btn ghost sm" onClick={() => act(r, "Dismissed")}>Dismiss</button></div> : <span style={{ color: "#766d66", fontSize: 12 }}>Closed</span> }]} /></Card>
  </>;
}

export function AdminContent() {
  const { db, run, refresh } = useAdmin();
  const [tab, setTab] = useState("sites");
  const [f, setF] = useState({ title: "", sub: "" });
  const rows = db.content[tab];
  const reload = () => refresh("sites", "services", "circuitsFaqs", "audit");
  const add = async (e) => {
    e.preventDefault();
    const ok = await run(async () => {
      if (tab === "sites") await api("/admin/sites", { method: "POST", body: { name: f.title, location: f.sub } });
      else await api(`/admin/content/${tab}`, { method: "POST", body: f });
      await reload();
    }, "Added");
    if (ok) setF({ title: "", sub: "" });
  };
  const del = (r) => run(async () => {
    if (tab === "sites") await api(`/admin/sites/${r.id}`, { method: "PATCH", body: { active: false } });
    else await api(`/admin/content/${tab}/${r.id}`, { method: "DELETE" });
    await reload();
  }, tab === "sites" ? "Site unlisted" : "Removed");
  return <>
    <PageHead title="Content Management" sub="Sites, circuits and FAQs shown on the public website." />
    <Tabs tabs={["sites", "circuits", "faqs"]} value={tab} onChange={setTab} />
    <div className="x-two"><Card><Table rows={rows} cols={[{ h: "Title", k: "title" }, { h: "Details", k: "sub" }, { h: "", r: (r) => <button className="x-btn danger sm" onClick={() => del(r)}>{tab === "sites" ? "Unlist" : "Delete"}</button> }]} /></Card>
      <Card title={`Add to ${tab}`}><form onSubmit={add}><Field label="Title"><input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field><Field label={tab === "sites" ? "Location (e.g. Kathmandu, Bagmati)" : "Details"}><input required={tab === "sites"} value={f.sub} onChange={(e) => setF({ ...f, sub: e.target.value })} /></Field><button className="x-btn">Add</button></form></Card></div>
  </>;
}

export function AdminReports() {
  const { db } = useAdmin();
  const bySite = siteList.map((s) => ({ l: s.name.split(" ")[0], v: db.bookings.filter((b) => b.siteId === s.id).length })).filter((d) => d.v);
  const roles = ["pilgrim", "manager", "guide", "admin"].map((r) => ({ l: r, v: db.users.filter((u) => u.role === r).length }));
  const rev = siteList.map((s) => ({ l: s.name.split(" ")[0], v: revenue(db.bookings.filter((b) => b.siteId === s.id)) })).filter((d) => d.v);
  return <>
    <PageHead title="Reports & Analytics" sub="Computed from live bookings and users." />
    <div className="x-grid g3"><Card title="Bookings per site"><Bars data={bySite} /></Card><Card title="Revenue per site (NPR)"><Bars data={rev} /></Card><Card title="Users by role"><Bars data={roles} /></Card></div>
  </>;
}

export function AdminSettings() {
  const { db, run, refresh } = useAdmin();
  const [fee, setFee] = useState(db.settings.platformFee);
  const [gfee, setGfee] = useState(db.settings.guideFee);
  useEffect(() => { setFee(db.settings.platformFee); setGfee(db.settings.guideFee); }, [db.settings.platformFee, db.settings.guideFee]);
  const patch = (body, msg) => run(async () => { await api("/admin/settings", { method: "PATCH", body }); await refresh("settings", "audit"); }, msg);
  const save = (e) => { e.preventDefault(); const v = Math.max(0, Math.min(30, +fee || 0)); patch({ platformFee: v, guideFee: Math.max(0, +gfee || 0) }, "Settings saved"); };
  const payout = (p, status) => run(async () => { await api(`/admin/payouts/${p.id}`, { method: "PATCH", body: { status } }); await refresh("adminPayouts", "audit"); }, `Payout marked ${status.toLowerCase()}`);
  return <>
    <PageHead title="Settings & Audit Log" />
    <div className="x-two"><Card title="Audit log"><Table rows={db.audit} cols={[{ h: "Time", k: "time" }, { h: "Actor", k: "actor" }, { h: "Action", k: "action" }]} /></Card>
      <div className="x-grid"><Card title="Platform"><form onSubmit={save}><Field label="Platform fee (%)"><input type="number" min="0" max="30" value={fee} onChange={(e) => setFee(e.target.value)} /></Field>
        <Field label="Guide fee per booking (NPR)"><input type="number" min="0" value={gfee} onChange={(e) => setGfee(e.target.value)} /></Field>
        <label className="x-row" style={{ fontSize: 13, marginBottom: 14 }}><input type="checkbox" checked={db.settings.maintenance} onChange={(e) => patch({ maintenance: e.target.checked }, e.target.checked ? "Maintenance mode on" : "Maintenance mode off")} /> Maintenance mode (pauses new bookings)</label><button className="x-btn">Save</button></form></Card>
        <Card title="Site payout requests"><Table rows={db.adminPayouts} empty="No payout requests." cols={[{ h: "Site", k: "site" }, { h: "Date", k: "date" }, { h: "Amount", r: (p) => money(p.amount) }, { h: "Status", r: (p) => <Badge>{p.status}</Badge> },
          { h: "", r: (p) => p.status === "Pending" ? <div className="x-row"><button className="x-btn sm" onClick={() => window.confirm(`Mark ${money(p.amount)} as paid to ${p.site}? Send the money first.`) && payout(p, "Paid")}>Mark paid</button><button className="x-btn danger sm" onClick={() => payout(p, "Rejected")}>Reject</button></div> : null }]} /></Card></div></div>
  </>;
}
