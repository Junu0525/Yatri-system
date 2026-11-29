import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Languages, CalendarCheck, ShieldCheck, MapPin } from "lucide-react";
import { api } from "../api";
import { Modal, Field, Stars } from "../components/ui";
import { useApp } from "../context/AppContext";

export default function GuideDetails() {
  const { id } = useParams();
  const { toast, user } = useApp();
  const [g, setG] = useState(null);
  const [state, setState] = useState("loading");
  const [open, setOpen] = useState(false);
  const [rev, setRev] = useState(null);
  useEffect(() => { setState("loading"); api(`/guides/${id}`).then((x) => { setG(x); setState("ok"); }).catch(() => setState("missing")); }, [id]);
  if (state === "loading") return <div className="x-page"><div className="x-wrap"><div className="x-empty">Loading guide…</div></div></div>;
  if (!g) return <div className="x-page"><div className="x-wrap"><div className="x-card"><h1>Guide not found</h1><Link className="x-btn" to="/guides">Back to guides</Link></div></div></div>;
  return (
    <div className="x-page"><div className="x-wrap">
      <p style={{ fontSize: 12 }}><Link to="/">Home</Link> / <Link to="/guides">Guides</Link> / {g.name}</p>
      <div className="x-profile">
        <div className="x-grid">
          <div className="x-card"><div className="x-row" style={{ gap: 20, alignItems: "center" }}>
            <div className="x-avatar">{g.name.split(" ").map((x) => x[0]).slice(0, 2).join("")}</div>
            <div><span className="x-chip">{g.badge}</span><h1 style={{ margin: "6px 0" }}>{g.name}</h1>
              <div style={{ color: "#766d66", fontSize: 13 }}><MapPin size={13} /> {g.place}</div>
              <div style={{ marginTop: 6 }}><Stars n={Math.round(g.rating || 0)} /> <b>{g.rating ?? "New"}</b> <small>({g.reviews} reviews) <ShieldCheck size={12} /> Verified</small></div></div>
          </div></div>
          <div className="x-card"><h3>Sacred specialization</h3><p className="x-lead">{g.specialty}</p>
            <h3>Details</h3>
            <p className="x-lead" style={{ lineHeight: 2 }}><Languages size={14} /> Languages: <b>{g.languages}</b><br />Dakshina: <b>{g.dakshina}</b><br /><CalendarCheck size={14} /> {g.availability}</p>
            <div>{g.remote && <span className="x-chip">Remote video sankalpa</span>}{g.escort && <span className="x-chip">Senior / family escort</span>}<span className="x-chip">{g.tradition} tradition</span></div></div>
          <div className="x-card"><div className="x-row" style={{ justifyContent: "space-between" }}><h3 style={{ margin: 0 }}>Pilgrim reviews</h3>{user?.role === "pilgrim" && <button className="x-btn ghost sm" onClick={() => setRev({ rating: 5, text: "" })}>Write a review</button>}</div>
            {g.reviewList.length === 0 && <p className="x-lead">No reviews yet. Pilgrims can review a guide after a completed booking.</p>}
            {g.reviewList.map((r) => <div className="x-reply" key={r.id}><strong>{r.author} <Stars n={r.rating} /></strong><p>{r.text}</p></div>)}</div>
        </div>
        <aside className="x-sum"><h3 style={{ marginTop: 0 }}>Book {g.name.split(" ")[0]}</h3>
          <p className="x-lead" style={{ fontSize: 13 }}>Guide fee applies per booking. Temple offerings are charged separately at fixed rates.</p>
          <div className="x-row"><Link className="x-btn" to={`/book?guide=${g.id}`}>Book guide</Link><button className="x-btn ghost" onClick={() => setOpen(true)}>Contact</button>{user?.role === "pilgrim" && <Link className="x-btn ghost" to={`/dashboard/messages?to=${g.id}`}>Chat</Link>}</div></aside>
      </div>
      {rev && <Modal title={`Review ${g.name}`} onClose={() => setRev(null)}>
        <form onSubmit={async (e) => { e.preventDefault(); try { await api(`/guides/${g.id}/reviews`, { method: "POST", body: rev }); setRev(null); setG(await api(`/guides/${g.id}`)); toast("Thank you. Your review is published."); } catch (err) { toast(err.message); } }}>
          <Field label="Rating"><select value={rev.rating} onChange={(e) => setRev({ ...rev, rating: +e.target.value })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}</select></Field>
          <Field label="Your experience" hint="You can review a guide once, after a completed booking with them."><textarea rows={4} maxLength={1000} value={rev.text} onChange={(e) => setRev({ ...rev, text: e.target.value })} placeholder="How was the guidance?" /></Field>
          <button className="x-btn">Publish review</button></form></Modal>}
      {open && <Modal title={`Contact ${g.name}`} onClose={() => setOpen(false)}>
        <form onSubmit={async (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); try { await api(`/guides/${g.id}/messages`, { method: "POST", body: f }); setOpen(false); toast("Message sent. The guide will reply by email."); } catch (err) { toast(err.message); } }}>
          <Field label="Your name"><input name="name" required defaultValue={user?.name || ""} /></Field><Field label="Email"><input name="email" type="email" required defaultValue={user?.email || ""} /></Field>
          <Field label="Message"><textarea name="message" rows={4} required placeholder="Tell the guide about your plans" /></Field><button className="x-btn">Send message</button></form></Modal>}
    </div></div>
  );
}
