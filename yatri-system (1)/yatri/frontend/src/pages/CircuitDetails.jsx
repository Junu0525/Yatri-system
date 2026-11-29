import { useEffect, useState } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import { Users, Mountain, Gauge, Clock, Bookmark, Share2, Printer, Headset, CheckCircle2, Phone, ShieldAlert } from "lucide-react";
import { useApp } from "../context/AppContext";
import { api } from "../api";
import { circuitDetails, circuitContacts, circuitIncludes } from "../data/circuits";
import "./CircuitDetails.css";

function Pic({ src, alt, caption }) {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  return <figure className="cd-pic"><img src={src} alt={alt} loading="lazy" onError={() => setOk(false)} /><figcaption>{caption}</figcaption></figure>;
}

export default function CircuitDetails() {
  const { id } = useParams();
  const { hash } = useLocation();
  const nav = useNavigate();
  const { db, user, toast, run, refresh } = useApp();
  const c = circuitDetails[id];
  const today = new Date().toISOString().slice(0, 10);

  const blank = { place: c?.places[0] || "", date: "", travelers: 2, duration: c?.days || 3, transport: c?.transport || "Flight", name: user?.name || "", contact: user?.phone || user?.email || "" };
  const [f, setF] = useState(blank);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(null);
  const [msg, setMsg] = useState("");
  const [msgContact, setMsgContact] = useState("");
  const [msgErr, setMsgErr] = useState("");
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (hash === "#book") document.getElementById("book-tour")?.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo(0, 0);
  }, [id, hash]);

  if (!c) {
    return (
      <div className="x-page"><div className="x-wrap">
        <h1>Circuit not found</h1>
        <p className="x-lead">We couldn't find that pilgrimage circuit.</p>
        <Link className="x-btn" to="/plan-visits">Back to Plan your visits</Link>
      </div></div>
    );
  }

  const saved = !!user && db.itineraries.some((i) => i.email === user.email && i.title === c.name);
  const savePlan = async () => {
    if (!user) { toast("Please log in to save this plan"); return nav("/login", { state: { from: `/circuit/${c.id}` } }); }
    if (saved) return toast("Already in your itineraries");
    if (user.role !== "pilgrim") return toast("Only pilgrim accounts can save itineraries.");
    await run(async () => { await api("/itineraries", { method: "POST", body: { title: c.name, days: c.days, stops: c.stops } }); await refresh("itineraries"); }, "Plan saved to My Itineraries");
  };
  const share = async () => {
    const url = window.location.href.split("#")[0];
    try {
      if (navigator.share) await navigator.share({ title: c.name, url });
      else { await navigator.clipboard.writeText(url); toast("Link copied"); }
    } catch { }
  };

  const bookTour = async (e) => {
    e.preventDefault(); setErr("");
    if (!f.date) return setErr("Please choose your travel date.");
    if (f.date < today) return setErr("Travel date cannot be in the past.");
    if (!f.name.trim() || !f.contact.trim()) return setErr("Contact name and contact info are required.");
    const row = { circuitId: c.id, circuit: c.name, place: f.place, date: f.date, travelers: +f.travelers || 1, duration: `${f.duration} days`, transport: f.transport, name: f.name.trim(), contact: f.contact.trim(), email: user?.email || "" };
    try {
      const { id: ref } = await api("/tour-requests", { method: "POST", body: row });
      setDone({ ...row, id: ref }); toast("Tour request sent");
      if (user) refresh("tours");
    } catch (e2) { setErr(e2.message); }
  };

  const sendInquiry = async (e) => {
    e.preventDefault(); setMsgErr("");
    if (msg.trim().length < 10) return setMsgErr("Please write at least a short question (10+ characters).");
    const contact = user?.email || msgContact.trim();
    if (!contact) return setMsgErr("Please add your email or phone so we can reply.");
    try {
      await api("/inquiries", { method: "POST", body: { circuitId: c.id, circuit: c.name, message: msg.trim(), contact, email: user?.email || "" } });
      setMsg(""); setMsgContact(""); toast("Inquiry sent. We reply within 2 hours.");
      if (user) refresh("tours");
    } catch (e2) { setMsgErr(e2.message); }
  };

  const stats = [[Users, "Group Size", c.groupSize, "People"], [Mountain, "Maximum Altitude", c.altitude, c.altitudeNote], [Gauge, "Trip Difficulty", c.difficulty, c.difficultyNote], [Clock, "Tour Duration", `${c.days} Days`, `${c.nights} Nights / ${c.days} Days`]];

  return (
    <div className="cd-page"><div className="cd-wrap">
      <p className="cd-crumb"><Link to="/plan-visits">Plan your visits</Link> &gt; View Full Day by Day Itinerary</p>
      <h1>Featured Sacred Pilgrimage Circuits</h1>
      <h2 className="cd-sub">{c.name}</h2>

      <section className="cd-top">
        <div className="cd-hero"><img src={c.image} alt={c.name} /></div>
        <div className="cd-price">
          <h2>Price: {c.price}</h2>
          <div className="cd-stats">{stats.map(([Icon, l, v, n]) => <div className="cd-stat" key={l}><small><Icon size={13} /> {l}</small><strong>{v}</strong><em>{n}</em></div>)}</div>
          <Link className="cd-bookbtn" to={`/book?site=${c.siteId}`}>Book Online Puja</Link>
          <div className="cd-actions">
            <button onClick={savePlan}><Bookmark size={13} /> {saved ? "Saved" : "Save Plan"}</button>
            <button onClick={share}><Share2 size={13} /> Share Details</button>
            <button onClick={() => window.print()}><Printer size={13} /> Print Info</button>
          </div>
        </div>
      </section>

      <div className="cd-main">
        <div>
          <section className="cd-card">
            <h2>{c.heading}</h2>
            {c.intro.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
            <div className="cd-hl">{c.highlights.map((h) => <div key={h.t}><b>{h.t}</b><p>{h.d}</p></div>)}</div>
          </section>

          <div className="cd-gallery">{c.gallery.map((g) => <Pic key={g.src} src={g.src} alt={g.caption} caption={g.caption} />)}</div>

          <section className="cd-itin">
            <h2>{c.name.replace(" Package", "")} Itinerary</h2>
            <ol>{c.itinerary.map((d, i) => (
              <li key={d.title}><i className="cd-dot" /><span className="cd-day">Day {String(i + 1).padStart(2, "0")}</span><div><h3>{d.title}</h3><p>{d.desc}</p></div></li>
            ))}</ol>
          </section>
        </div>

        <aside className="cd-side">
          <section className="cd-box" id="book-tour">
            <div className="cd-box-h"><div><small>PADT AUTHORIZED</small><h3>Book Your Tour</h3></div></div>
            {done ? (
              <div className="cd-done">
                <CheckCircle2 size={36} color="#1d6b35" />
                <h4>Request received</h4>
                <p>Reference <b>{done.id}</b>. Our tour team will contact {done.name} on {done.contact} to confirm availability and payment.</p>
                <div className="cd-done-row">
                  {user && <Link className="cd-submit" to="/dashboard/tours">View my requests</Link>}
                  <button className="cd-ghost" onClick={() => { setDone(null); setF(blank); }}>Book another</button>
                </div>
              </div>
            ) : (
              <form onSubmit={bookTour}>
                {err && <div className="x-err" role="alert">{err}</div>}
                <label>Select Sacred Place<select value={f.place} onChange={up("place")}>{c.places.map((p) => <option key={p}>{p}</option>)}</select></label>
                <div className="cd-two">
                  <label>Travel Date<input type="date" min={today} value={f.date} onChange={up("date")} /></label>
                  <label>No of Travelers<input type="number" min="1" max="16" value={f.travelers} onChange={up("travelers")} /></label>
                </div>
                <div className="cd-two">
                  <label>Travel duration<select value={f.duration} onChange={up("duration")}>{[0, 1, 2].map((n) => <option key={n} value={c.days + n}>{c.days + n} days{n === 0 ? " (standard)" : ` (+${n} rest day${n > 1 ? "s" : ""})`}</option>)}</select></label>
                  <label>Transportation<select value={f.transport} onChange={up("transport")}>{["Flight", "Private vehicle", "Tourist bus"].map((t) => <option key={t}>{t}</option>)}</select></label>
                </div>
                <div className="cd-two">
                  <label>Contact Name<input value={f.name} onChange={up("name")} /></label>
                  <label>Contact Info<input value={f.contact} onChange={up("contact")} placeholder="Phone or email" /></label>
                </div>
                <div className="cd-incl"><CheckCircle2 size={14} /> {circuitIncludes}</div>
                <button className="cd-submit">Book The Religious tour</button>
              </form>
            )}
          </section>

          <section className="cd-box cd-ask">
            <div className="cd-box-h"><h3><Headset size={16} /> Ask Our Tour Manager</h3><span className="cd-pill">Replies &lt; 2 hrs</span></div>
            <p>Have questions regarding wheelchair arrangements, priest assignments, or festival timing?</p>
            <form onSubmit={sendInquiry}>
              {msgErr && <div className="x-err" role="alert">{msgErr}</div>}
              <textarea rows={3} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Type your query for the Trust Care Desk..." />
              {!user && <input className="cd-contact" value={msgContact} onChange={(e) => setMsgContact(e.target.value)} placeholder="Your email or phone" />}
              <button className="cd-send">Send Inquiry</button>
            </form>
            <h5>SANCTUM EMERGENCY CONTACTS</h5>
            <div className="cd-em"><span><Phone size={11} /> Control Room:</span><b>{circuitContacts.control}</b></div>
            <div className="cd-em"><span><ShieldAlert size={11} /> Tourist Police:</span><b>{circuitContacts.police}</b></div>
          </section>

          <section className="cd-box cd-quick">
            <h3>Quick Info</h3>
            <div><span>Best Time:</span> {c.bestTime}</div>
            <div><span>Starting Point:</span> {c.startPoint}</div>
            <div><span>Tour type:</span> {c.tourType}</div>
          </section>
        </aside>
      </div>
    </div></div>
  );
}
