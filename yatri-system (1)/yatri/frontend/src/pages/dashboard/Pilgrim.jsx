import PasswordInput from "../../components/PasswordInput";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarCheck, CheckCircle2, Heart, Map, Bell } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { siteList, siteName, money } from "../../data/mock";
import { PageHead, StatCard, Card, Table, Badge, Tabs, Modal, Field, Stars } from "../../components/ui";
import { api } from "../../api";

const today = () => new Date().toISOString().slice(0, 10);
const useMine = () => { const a = useApp(); return { ...a, mine: a.db.bookings.filter((b) => b.email === a.user.email) }; };

export function PilgrimHome() {
  const { mine, db, user } = useMine();
  const upcoming = mine.filter((b) => ["Pending", "Confirmed"].includes(b.status) && b.date >= today()).sort((a, b) => a.date.localeCompare(b.date));
  const saved = (db.saved[user.email] || []).length;
  const trips = db.itineraries.filter((i) => i.email === user.email).length;
  const notes = db.notifications.filter((n) => n.role === "pilgrim").slice(0, 3);
  return <>
    <PageHead title={`Namaste, ${user.name.split(" ")[0]}`} sub="Here is your pilgrimage at a glance." action={<Link className="x-btn" to="/book">Book a visit</Link>} />
    <div className="x-grid g4" style={{ marginBottom: 20 }}>
      <StatCard icon={CalendarCheck} label="Upcoming" value={upcoming.length} />
      <StatCard icon={CheckCircle2} label="Completed" value={mine.filter((b) => b.status === "Completed").length} />
      <StatCard icon={Heart} label="Saved sites" value={saved} />
      <StatCard icon={Map} label="Itineraries" value={trips} />
    </div>
    <div className="x-grid g2">
      <Card title="Next booking" action={<Link className="x-link" to="/dashboard/bookings">All bookings</Link>}>
        {upcoming[0] ? <div><b>{upcoming[0].service}</b><p className="x-lead" style={{ margin: "4px 0 10px" }}>{siteName(upcoming[0].siteId)} · {upcoming[0].date} · {upcoming[0].people} pilgrim(s)</p><Badge>{upcoming[0].status}</Badge></div> : <div className="x-empty">No upcoming bookings. <Link className="x-link" to="/explore-sites">Explore sites</Link></div>}
      </Card>
      <Card title="Recent notifications" action={<Link className="x-link" to="/dashboard/notifications">View all</Link>}>
        <div className="x-list">{notes.map((n) => <div className="x-item" key={n.id}><Bell size={16} /><div className="grow"><strong style={{ fontWeight: n.read ? 400 : 700 }}>{n.text}</strong><small>{n.time}</small></div></div>)}</div>
      </Card>
    </div>
  </>;
}

export function PilgrimBookings() {
  const { mine, run, refresh } = useMine();
  const [tab, setTab] = useState("All");
  const rows = mine.filter((b) => tab === "All" || (tab === "Upcoming" ? ["Pending", "Confirmed"].includes(b.status) : tab === "Past" ? b.status === "Completed" : b.status === "Cancelled"));
  const cancel = (b) => { if (!window.confirm(`Cancel booking ${b.id}?`)) return; run(async () => { await api(`/bookings/${b.id}/status`, { method: "PATCH", body: { status: "Cancelled" } }); await refresh("bookings", "notifications"); }, "Booking cancelled"); };
  return <>
    <PageHead title="My Bookings" sub="Track, view or cancel your bookings." action={<Link className="x-btn" to="/book">New booking</Link>} />
    <Tabs tabs={["All", "Upcoming", "Past", "Cancelled"]} value={tab} onChange={setTab} />
    <Card><Table rows={rows} empty="No bookings in this view." cols={[
      { h: "ID", k: "id" }, { h: "Site", r: (b) => siteName(b.siteId) }, { h: "Service", k: "service" }, { h: "Date", k: "date" }, { h: "Amount", r: (b) => money(b.amount) }, { h: "Status", r: (b) => <Badge>{b.status}</Badge> },
      { h: "", r: (b) => <div className="x-row"><Link className="x-btn ghost sm" to={`/dashboard/bookings/${b.id}`}>Details</Link>{["Pending", "Confirmed"].includes(b.status) && <button className="x-btn danger sm" onClick={() => cancel(b)}>Cancel</button>}</div> }]} /></Card>
  </>;
}

export function PilgrimSaved() {
  const { db, user, run, refresh } = useApp();
  const ids = db.saved[user.email] || [];
  const remove = (id) => run(async () => { await api(`/saved/${id}`, { method: "DELETE" }); await refresh("saved"); }, "Removed from saved");
  const add = (id) => run(async () => { await api(`/saved/${id}`, { method: "PUT" }); await refresh("saved"); }, "Saved");
  const sites = siteList.filter((s) => ids.includes(s.id));
  return <>
    <PageHead title="Saved Sites" sub="Your wishlist of sacred places." />
    {sites.length === 0 ? <div className="x-empty">No saved sites yet.</div> : <div className="x-list">{sites.map((s) => <div className="x-item" key={s.id}><img src={s.image} alt="" /><div className="grow"><strong>{s.name}</strong><small>{s.location}</small></div><Link className="x-btn ghost sm" to={`/site/${s.id}`}>View</Link><Link className="x-btn sm" to={`/book?site=${s.id}`}>Book</Link><button className="x-btn danger sm" onClick={() => remove(s.id)}>Remove</button></div>)}</div>}
    <Card title="Add a site" className="" ><div className="x-row">{siteList.filter((s) => !ids.includes(s.id)).map((s) => <button key={s.id} className="x-btn ghost sm" onClick={() => add(s.id)}>+ {s.name}</button>)}</div></Card>
  </>;
}

export function PilgrimItineraries() {
  const { db, user, run, refresh } = useApp();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ title: "", start: "", days: 3, stops: "" });
  const mine = db.itineraries.filter((i) => i.email === user.email);
  const save = async (e) => { e.preventDefault(); const ok = await run(async () => { await api("/itineraries", { method: "POST", body: { title: f.title, start: f.start || null, days: +f.days, stops: f.stops.split(",").map((x) => x.trim()).filter(Boolean) } }); await refresh("itineraries"); }, "Itinerary saved"); if (ok) { setOpen(false); setF({ title: "", start: "", days: 3, stops: "" }); } };
  return <>
    <PageHead title="My Itineraries" sub="Plan multi-day yatras." action={<button className="x-btn" onClick={() => setOpen(true)}>New itinerary</button>} />
    {mine.length === 0 ? <div className="x-empty">No itineraries yet. <Link className="x-link" to="/plan-visits">Open the planner</Link></div> :
      <div className="x-grid g2">{mine.map((i) => <Card key={i.id} title={i.title} action={<button className="x-btn danger sm" onClick={() => run(async () => { await api(`/itineraries/${i.id}`, { method: "DELETE" }); await refresh("itineraries"); }, "Itinerary deleted")}>Delete</button>}>
        <p className="x-lead" style={{ margin: "0 0 10px" }}>Starts {i.start || "TBD"} · {i.days} days</p>{i.stops.map((s, n) => <span className="x-chip" key={s + n}>{n + 1}. {s}</span>)}</Card>)}</div>}
    {open && <Modal title="New itinerary" onClose={() => setOpen(false)}><form onSubmit={save}>
      <Field label="Title"><input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
      <div className="x-grid g2"><Field label="Start date"><input type="date" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></Field><Field label="Days"><input type="number" min="1" max="30" value={f.days} onChange={(e) => setF({ ...f, days: e.target.value })} /></Field></div>
      <Field label="Stops" hint="Separate with commas"><input value={f.stops} onChange={(e) => setF({ ...f, stops: e.target.value })} placeholder="Pokhara, Jomsom, Muktinath" /></Field><button className="x-btn">Save</button></form></Modal>}
  </>;
}

export function PilgrimActivity() {
  const [asks, setAsks] = useState([]);
  const [hot, setHot] = useState([]);
  useEffect(() => {
    api("/community/scholar-questions/mine").then(setAsks).catch(() => {});
    api("/community/discussions?type=trending").then((l) => setHot(l.slice(0, 3))).catch(() => {});
  }, []);
  return <>
    <PageHead title="Community Activity" sub="Your questions and what is trending." action={<Link className="x-btn" to="/community">Go to community</Link>} />
    <Card title="Your questions to the scholars"><Table rows={asks} empty="You haven't asked a scholar anything yet." cols={[{ h: "Question", r: (q) => q.discussionId ? <Link className="x-link" to={`/community/${q.discussionId}`}>{q.question}</Link> : q.question }, { h: "Status", r: (q) => <Badge>{q.status}</Badge> }]} /></Card>
    <Card title="Trending now" className="" ><div className="x-list">{hot.map((d) => <Link key={d.id} className="x-item" to={`/community/${d.id}`}><div className="grow"><strong>{d.title}</strong><small>{d.replies} replies · {d.votes} upvotes</small></div></Link>)}</div></Card>
  </>;
}

export function PilgrimReviews() {
  const { db, user, run, refresh } = useApp();
  const [open, setOpen] = useState(false);
  const doneSites = [...new Set(db.bookings.filter((b) => b.status === "Completed").map((b) => b.siteId))];
  const [f, setF] = useState({ siteId: "", rating: 5, text: "" });
  const mine = db.reviews.filter((r) => r.email === user.email);
  const save = async (e) => { e.preventDefault(); const ok = await run(async () => { await api("/reviews", { method: "POST", body: { siteId: f.siteId || doneSites[0], rating: +f.rating, text: f.text } }); await refresh("myReviews", "sites"); }, "Review published"); if (ok) { setOpen(false); setF({ siteId: "", rating: 5, text: "" }); } };
  return <>
    <PageHead title="My Reviews" sub="Share honest feedback about places and guides." action={<button className="x-btn" onClick={() => setOpen(true)}>Write a review</button>} />
    <div className="x-list">{mine.length === 0 && <div className="x-empty">No reviews yet.</div>}{mine.map((r) => <div className="x-item" key={r.id}><div className="grow"><strong>{siteName(r.siteId)} <Stars n={r.rating} /></strong><small>{r.date}</small><p style={{ margin: "6px 0 0", fontSize: 13 }}>{r.text}</p>{r.reply && <div className="x-reply"><strong>Site reply</strong><p>{r.reply}</p></div>}</div><button className="x-btn danger sm" onClick={() => run(async () => { await api(`/reviews/${r.id}`, { method: "DELETE" }); await refresh("myReviews"); }, "Review deleted")}>Delete</button></div>)}</div>
    {open && <Modal title="Write a review" onClose={() => setOpen(false)}>{doneSites.length === 0 ? <p className="x-lead">You can review a site after a booking there is marked Completed.</p> : <form onSubmit={save}>
      <Field label="Site"><select value={f.siteId || doneSites[0]} onChange={(e) => setF({ ...f, siteId: e.target.value })}>{doneSites.map((id) => <option key={id} value={id}>{siteName(id)}</option>)}</select></Field>
      <Field label="Rating"><select value={f.rating} onChange={(e) => setF({ ...f, rating: e.target.value })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select></Field>
      <Field label="Your experience"><textarea required rows={4} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></Field><button className="x-btn">Publish</button></form>}</Modal>}
  </>;
}

export function PilgrimProfile() {
  const { user, run, refreshUser, logout } = useApp();
  const nav = useNavigate();
  const [f, setF] = useState({ name: user.name, phone: user.phone || "", country: user.country || "" });
  const [pw, setPw] = useState({ cur: "", next: "" });
  const [err, setErr] = useState("");
  const save = (e) => { e.preventDefault(); run(async () => { await api("/auth/me", { method: "PATCH", body: f }); await refreshUser(); }, "Profile updated"); };
  const changePw = async (e) => {
    e.preventDefault();
    if (pw.next.length < 8) return setErr("Use at least 8 characters.");
    setErr("");
    const ok = await run(() => api("/auth/change-password", { method: "POST", body: { current: pw.cur, password: pw.next } }), "Password changed");
    if (ok) setPw({ cur: "", next: "" });
  };
  const del = async () => {
    if (!window.confirm("Delete your account? Your personal details are erased; booking and payment records are kept for accounting. This cannot be undone.")) return;
    const password = window.prompt("Enter your password to confirm:");
    if (!password) return;
    const ok = await run(() => api("/auth/me", { method: "DELETE", body: { password } }), "Account deleted");
    if (ok) { logout(); nav("/"); }
  };
  return <>
    <PageHead title="Profile & Settings" sub={user.email} />
    <div className="x-grid g2">
      <Card title="Personal details"><form onSubmit={save}>
        <Field label="Full name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></Field>
        <Field label="Mobile"><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <Field label="Country"><input value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} /></Field><button className="x-btn">Save changes</button></form></Card>
      <Card title="Change password"><form onSubmit={changePw}>{err && <div className="x-err">{err}</div>}
        <Field label="Current password"><PasswordInput value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} required /></Field>
        <Field label="New password"><PasswordInput value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required /></Field><button className="x-btn">Update password</button></form>
        <hr style={{ border: 0, borderTop: "1px solid #e8dfd2", margin: "22px 0" }} /><button className="x-btn danger" onClick={del}>Delete my account</button></Card>
    </div>
  </>;
}
