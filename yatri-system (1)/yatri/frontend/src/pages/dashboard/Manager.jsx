import { useEffect, useState } from "react";
import { CalendarCheck, Clock, Wallet, Star } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { siteName, siteList, money, serviceTypes } from "../../data/mock";
import { PageHead, StatCard, Card, Table, Badge, Tabs, Modal, Field, Bars, Stars } from "../../components/ui";
import { api } from "../../api";

const useSite = () => {
  const a = useApp();
  const siteId = a.user.siteId || (a.user.role === "manager" ? null : siteList[0].id);
  const bookings = a.db.bookings.filter((b) => b.siteId === siteId);
  const reviews = a.db.reviews.filter((r) => r.siteId === siteId);
  return { ...a, siteId, bookings, reviews };
};
const earned = (l) => l.filter((b) => ["Confirmed", "Completed"].includes(b.status));

function BookingActions({ b }) {
  const { run, refresh } = useApp();
  const to = (status) => run(async () => { await api(`/bookings/${b.id}/status`, { method: "PATCH", body: { status } }); await refresh("bookings", "earnings", "notifications"); }, `Booking ${status.toLowerCase()}`);
  if (b.status === "Pending") return <div className="x-row"><button className="x-btn sm" onClick={() => to("Confirmed")}>Accept</button><button className="x-btn danger sm" onClick={() => to("Rejected")}>Reject</button></div>;
  if (b.status === "Confirmed") return <button className="x-btn ghost sm" onClick={() => to("Completed")}>Mark completed</button>;
  return <span style={{ color: "#766d66", fontSize: 12 }}>—</span>;
}

export function ManagerHome() {
  const { bookings, reviews, siteId, db } = useSite();
  const pending = bookings.filter((b) => b.status === "Pending");
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : "—";
  return <>
    <PageHead title={siteName(siteId)} sub="Site manager overview" />
    <div className="x-grid g4" style={{ marginBottom: 20 }}>
      <StatCard icon={Clock} label="Pending requests" value={pending.length} />
      <StatCard icon={CalendarCheck} label="Total bookings" value={bookings.length} />
      <StatCard icon={Wallet} label="Gross revenue" value={money(earned(bookings).reduce((s, b) => s + b.amount, 0))} />
      <StatCard icon={Star} label="Average rating" value={avg} />
    </div>
    <Card title="Needs your approval"><Table rows={pending} empty="No pending requests." cols={[{ h: "ID", k: "id" }, { h: "Pilgrim", r: (b) => (b.pilgrim || b.email) }, { h: "Service", k: "service" }, { h: "Date", k: "date" }, { h: "People", k: "people" }, { h: "", r: (b) => <BookingActions b={b} /> }]} /></Card>
  </>;
}

export function ManagerSiteProfile() {
  const { db, run, refresh, siteId } = useSite();
  const cur = (db.siteProfiles || {})[siteId] || { description: "", timings: "05:00 – 21:00", rules: "Modest attire. No photography inside the sanctum.", dharmashala: true, wheelchair: false };
  const [f, setF] = useState(cur);
  useEffect(() => { setF(cur); }, [JSON.stringify(cur)]); // eslint-disable-line react-hooks/exhaustive-deps
  const save = (e) => { e.preventDefault(); run(async () => { await api("/manager/profile", { method: "PUT", body: f }); await refresh("site"); }, "Site profile saved"); };
  return <>
    <PageHead title="Site Profile" sub="This information appears on your public site page." />
    <form className="x-card" onSubmit={save} style={{ maxWidth: 720 }}>
      <Field label="Description"><textarea rows={4} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      <Field label="Opening hours"><input value={f.timings} onChange={(e) => setF({ ...f, timings: e.target.value })} /></Field>
      <Field label="Visitor rules"><textarea rows={3} value={f.rules} onChange={(e) => setF({ ...f, rules: e.target.value })} /></Field>
      <div className="x-row" style={{ marginBottom: 16, fontSize: 13 }}>
        <label><input type="checkbox" checked={f.dharmashala} onChange={(e) => setF({ ...f, dharmashala: e.target.checked })} /> Dharmashala available</label>
        <label><input type="checkbox" checked={f.wheelchair} onChange={(e) => setF({ ...f, wheelchair: e.target.checked })} /> Wheelchair accessible</label></div>
      <Field label="Photos" hint="Image upload needs a backend; add file upload when your API is ready."><input type="file" accept="image/*" multiple disabled /></Field>
      <button className="x-btn">Save profile</button></form>
  </>;
}

export function ManagerServices() {
  const { db, run, refresh, siteId } = useSite();
  const rows = db.services.filter((s) => s.siteId === siteId);
  const blank = { name: "", type: serviceTypes[0], price: 500, duration: "60 min", active: true, capacity: "" };
  const [edit, setEdit] = useState(null);
  const save = async (e) => {
    e.preventDefault();
    const body = { name: edit.name, price: +edit.price, duration: edit.duration, capacity: edit.capacity === "" || edit.capacity == null ? null : +edit.capacity };
    const ok = await run(async () => {
      if (edit.id) await api(`/services/${edit.id}`, { method: "PATCH", body });
      else await api("/services", { method: "POST", body: { ...body, siteId, type: edit.type } });
      await refresh("services", "sites");
    }, "Service saved");
    if (ok) setEdit(null);
  };
  const toggle = (sv) => run(async () => { await api(`/services/${sv.id}`, { method: "PATCH", body: { active: !sv.active } }); await refresh("services"); }, sv.active ? "Service paused" : "Service resumed");
  return <>
    <PageHead title="Services & Pricing" sub="Prices should match rates agreed with the temple committee." action={<button className="x-btn" onClick={() => setEdit(blank)}>Add service</button>} />
    <Card><Table rows={rows} empty="No services yet." cols={[{ h: "Service", k: "name" }, { h: "Type", k: "type" }, { h: "Price", r: (s) => money(s.price) }, { h: "Duration", k: "duration" }, { h: "Pilgrims per day", r: (s) => s.capacity ?? "No limit" }, { h: "Status", r: (s) => <Badge>{s.active ? "Active" : "Paused"}</Badge> },
      { h: "", r: (s) => <div className="x-row"><button className="x-btn ghost sm" onClick={() => setEdit(s)}>Edit</button><button className="x-btn ghost sm" onClick={() => toggle(s)}>{s.active ? "Pause" : "Resume"}</button></div> }]} /></Card>
    {edit && <Modal title={edit.id ? "Edit service" : "Add service"} onClose={() => setEdit(null)}><form onSubmit={save}>
      <Field label="Name"><input required value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
      <Field label="Type"><select disabled={!!edit.id} value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value })}>{serviceTypes.map((t) => <option key={t}>{t}</option>)}</select></Field>
      <div className="x-grid g2"><Field label="Price (NPR)"><input type="number" min="0" required value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} /></Field><Field label="Duration"><input value={edit.duration} onChange={(e) => setEdit({ ...edit, duration: e.target.value })} /></Field></div>
      <Field label="Max pilgrims per day" hint="Leave empty for no limit. Bookings stop once the day is full."><input type="number" min="1" step="1" value={edit.capacity ?? ""} onChange={(e) => setEdit({ ...edit, capacity: e.target.value })} /></Field>
      <button className="x-btn">Save</button></form></Modal>}
  </>;
}

export function ManagerBookings() {
  const { bookings, db } = useSite();
  const [tab, setTab] = useState("All");
  const rows = bookings.filter((b) => tab === "All" || b.status === tab);
  return <>
    <PageHead title="Bookings" sub="Accept, reject or complete pilgrim bookings." />
    <Tabs tabs={["All", "Pending", "Confirmed", "Completed", "Rejected", "Cancelled"]} value={tab} onChange={setTab} />
    <Card><Table rows={rows} empty="No bookings in this view." cols={[{ h: "ID", k: "id" }, { h: "Pilgrim", r: (b) => (b.pilgrim || b.email) }, { h: "Service", k: "service" }, { h: "Date", k: "date" }, { h: "People", k: "people" }, { h: "Amount", r: (b) => money(b.amount) }, { h: "Status", r: (b) => <Badge>{b.status}</Badge> }, { h: "", r: (b) => <BookingActions b={b} /> }]} /></Card>
  </>;
}

export function ManagerAvailability() {
  const { db, run, refresh, siteId } = useSite();
  const [m, setM] = useState(0);
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + m);
  const y = base.getFullYear(), mo = base.getMonth();
  const days = new Date(y, mo + 1, 0).getDate(), lead = base.getDay();
  const key = (d) => `${y}-${String(mo + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const closed = (d) => db.closedDates.some((c) => c.siteId === siteId && c.date === key(d));
  const toggle = (d) => run(async () => { if (closed(d)) await api(`/sites/${siteId}/closed-dates/${key(d)}`, { method: "DELETE" }); else await api(`/sites/${siteId}/closed-dates`, { method: "POST", body: { date: key(d) } }); await refresh("site"); });
  return <>
    <PageHead title="Availability Calendar" sub="Mark festival days or closures. Pilgrims cannot book closed dates." />
    <Card title={base.toLocaleString("en", { month: "long", year: "numeric" })} action={<div className="x-row"><button className="x-btn ghost sm" disabled={m === 0} onClick={() => setM(m - 1)}>Prev</button><button className="x-btn ghost sm" onClick={() => setM(m + 1)}>Next</button></div>}>
      <div className="x-cal">{["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => <b key={d}>{d}</b>)}
        {Array.from({ length: lead }).map((_, i) => <span key={"e" + i} />)}
        {Array.from({ length: days }, (_, i) => i + 1).map((d) => <button key={d} className={closed(d) ? "closed" : ""} onClick={() => toggle(d)} aria-pressed={closed(d)}>{d}</button>)}</div>
      <p className="x-lead" style={{ fontSize: 12, marginBottom: 0 }}>Red = closed for bookings. Click a date to toggle.</p></Card>
  </>;
}

export function ManagerTeam() {
  const { db, run, refresh } = useSite();
  const [f, setF] = useState({ name: "", role: "Priest", phone: "" });
  const add = async (e) => { e.preventDefault(); const ok = await run(async () => { await api("/manager/team", { method: "POST", body: f }); await refresh("team"); }, "Team member added"); if (ok) setF({ name: "", role: "Priest", phone: "" }); };
  return <>
    <PageHead title="Priests & Guides" sub="People linked to your site." />
    <div className="x-two"><Card><Table rows={db.team} cols={[{ h: "Name", k: "name" }, { h: "Role", k: "role" }, { h: "Phone", k: "phone" }, { h: "Status", r: (t) => <Badge>{t.status}</Badge> }, { h: "", r: (t) => <button className="x-btn danger sm" onClick={() => run(async () => { await api(`/manager/team/${t.id}`, { method: "DELETE" }); await refresh("team"); }, "Removed")}>Remove</button> }]} /></Card>
      <Card title="Add member"><form onSubmit={add}><Field label="Name"><input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Role"><select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{["Priest", "Head Priest", "Vedic Purohit", "Lama", "Pilgrim Escort"].map((r) => <option key={r}>{r}</option>)}</select></Field>
        <Field label="Phone"><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field><button className="x-btn">Add</button></form></Card></div>
  </>;
}

export function ManagerReviews() {
  const { reviews, run, refresh } = useSite();
  const [reply, setReply] = useState({});
  const send = (id) => run(async () => { await api(`/reviews/${id}/reply`, { method: "PATCH", body: { reply: reply[id] } }); await refresh("site"); }, "Reply posted");
  return <>
    <PageHead title="Reviews & Replies" sub="Respond to pilgrim feedback." />
    <div className="x-list">{reviews.length === 0 && <div className="x-empty">No reviews yet.</div>}
      {reviews.map((r) => <div className="x-card" key={r.id}><strong>{r.email} <Stars n={r.rating} /></strong><small style={{ marginLeft: 8, color: "#766d66" }}>{r.date}</small><p style={{ fontSize: 14 }}>{r.text}</p>
        {r.reply ? <div className="x-reply"><strong>Your reply</strong><p>{r.reply}</p></div> : <div className="x-row"><input className="x-input" style={{ flex: 1 }} placeholder="Write a reply" value={reply[r.id] || ""} onChange={(e) => setReply({ ...reply, [r.id]: e.target.value })} /><button className="x-btn sm" disabled={!reply[r.id]} onClick={() => send(r.id)}>Reply</button></div>}</div>)}</div>
  </>;
}

export function ManagerEarnings() {
  const { db, run, refresh } = useSite();
  const e = db.earnings || { gross: 0, net: 0, platformFee: 0, requested: 0, available: 0, byService: [] };
  const byService = e.byService.map((x) => ({ l: x.service.split(" ").slice(0, 2).join(" "), v: x.amount }));
  const request = () => run(async () => { await api("/manager/payouts", { method: "POST", body: {} }); await refresh("earnings", "payouts"); }, "Payout requested");
  const pending = db.payouts.some((p) => p.status === "Pending");
  return <>
    <PageHead title="Earnings & Payouts" sub="Counts only paid bookings that are confirmed or completed. Your net is the temple offering amount." action={<button className="x-btn" disabled={!e.available || pending} onClick={request}>Request payout ({money(e.available)})</button>} />
    <div className="x-grid g3" style={{ marginBottom: 20 }}><StatCard icon={Wallet} label="Gross collected" value={money(e.gross)} /><StatCard icon={Wallet} label="Platform fee" value={money(e.platformFee)} /><StatCard icon={Wallet} label="Net earnings (offerings)" value={money(e.net)} /></div>
    {pending && <div className="x-ok" style={{ marginBottom: 16 }}>A payout request is waiting for admin approval.</div>}
    <div className="x-grid g2"><Card title="Revenue by service">{byService.length ? <Bars data={byService} /> : <div className="x-empty">No earnings yet.</div>}</Card>
      <Card title="Payout history"><Table rows={db.payouts} empty="No payouts requested." cols={[{ h: "Date", k: "date" }, { h: "Amount", r: (p) => money(p.amount) }, { h: "Status", r: (p) => <Badge>{p.status}</Badge> }]} /></Card></div>
  </>;
}
