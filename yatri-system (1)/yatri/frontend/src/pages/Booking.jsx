import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import { CheckCircle2, Printer } from "lucide-react";
import { useApp } from "../context/AppContext";
import { siteList, money, siteName } from "../data/mock";
import { api, payBooking } from "../api";

const STEPS = ["Choose service", "Pilgrim details", "Payment", "Confirmation"];

export default function Booking() {
  const { db, user, ready, toast, refresh } = useApp();
  const [q] = useSearchParams();
  const loc = useLocation();
  const today = new Date().toISOString().slice(0, 10);
  const [step, setStep] = useState(0);
  const [siteId, setSiteId] = useState(q.get("site") || "pashupatinath");
  const [serviceId, setServiceId] = useState(q.get("service") || "");
  const [guideId, setGuideId] = useState(q.get("guide") || "");
  const [date, setDate] = useState("");
  const [people, setPeople] = useState(1);
  const [d, setD] = useState({ names: "", gotra: "", phone: user?.phone || "", sankalpa: "" });
  const [pay, setPay] = useState("esewa");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const [guides, setGuides] = useState([]);
  const [closed, setClosed] = useState([]);
  const [avail, setAvail] = useState(null);

  useEffect(() => { api("/guides?available=1").then(setGuides).catch(() => {}); }, []);
  useEffect(() => {
    if (!serviceId || !date) { setAvail(null); return; }
    let live = true;
    api(`/services/${serviceId}/availability?date=${date}`).then((a) => live && setAvail(a)).catch(() => live && setAvail(null));
    return () => { live = false; };
  }, [serviceId, date]);
  useEffect(() => { api(`/sites/${siteId}`).then((s) => setClosed(s.closedDates.map((c) => c.date))).catch(() => setClosed([])); }, [siteId]);

  const services = useMemo(() => db.services.filter((s) => s.siteId === siteId && s.active), [db.services, siteId]);
  const service = services.find((s) => s.id === serviceId);
  const guide = guides.find((g) => String(g.id) === String(guideId));
  const offering = (service?.price || 0) * people;
  const guideFee = guide ? db.settings.guideFee : 0;
  const fee = Math.round((offering + guideFee) * (db.settings.platformFee / 100));
  const total = offering + guideFee + fee;

  if (!ready) return <div className="x-page"><div className="x-wrap"><div className="x-empty">Loading…</div></div></div>;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname + loc.search }} replace />;
  if (user.role !== "pilgrim") return <div className="x-page"><div className="x-wrap"><div className="x-card"><h1>Bookings are for pilgrim accounts</h1><p className="x-lead">You are signed in as {user.role}. Log in with a pilgrim account to book.</p></div></div></div>;

  const next = () => {
    setErr("");
    if (step === 0) {
      if (!service) return setErr("Please choose a service.");
      if (!date) return setErr("Please choose a date.");
      if (date < today) return setErr("Date cannot be in the past.");
      if (closed.includes(date)) return setErr("This site is closed on the selected date. Please choose another date.");
      if (avail?.remaining != null && people > avail.remaining) return setErr(avail.remaining === 0 ? "This service is fully booked on that date. Please choose another date." : `Only ${avail.remaining} place(s) left on that date.`);
    }
    if (step === 1 && (!d.names.trim() || !d.phone.trim())) return setErr("Pilgrim name(s) and phone are required.");
    setStep(step + 1);
  };
  const startPayment = async (id) => {
    try { await payBooking(id, pay); }
    catch (e) { setErr(e.message); setBusy(false); }
  };
  const pay_ = async () => {
    setErr(""); setBusy(true);
    let b;
    try {
      b = await api("/bookings", { method: "POST", body: { serviceId, date, people, guideId: guideId || undefined, names: d.names, gotra: d.gotra, sankalpa: d.sankalpa, phone: d.phone, payment: pay } });
    } catch (e) { setErr(e.message); setBusy(false); return; }
    setDone(b); setStep(3); refresh("bookings", "notifications");
    toast("Booking created. Redirecting to payment…");
    await startPayment(b.id);
  };

  return (
    <div className="x-page"><div className="x-wrap">
      <h1>Book your sacred visit</h1>
      <p className="x-lead" style={{ marginBottom: 22 }}>Prices are set with each temple committee. Offerings and platform fee are shown separately.</p>
      <div className="x-steps">{STEPS.map((s, i) => <span key={s} className={i <= step ? "on" : ""}>{i + 1}. {s}</span>)}</div>
      {err && <div className="x-err" role="alert">{err}</div>}

      {step === 3 && done ? (
        <div className="x-receipt">
          <div className="x-row" style={{ color: "#1d6b35", fontWeight: 700 }}><CheckCircle2 /> Booking submitted</div>
          <h2 style={{ margin: "10px 0 4px" }}>{done.id}</h2>
          <p className="x-lead" style={{ margin: "0 0 14px" }}>Your booking is saved. Payment is completed on the {pay === "khalti" ? "Khalti" : "eSewa"} page; the temple confirms after that. Track it in your dashboard.</p>
          <div className="x-row" style={{ alignItems: "flex-start", justifyContent: "space-between" }}>
            <div style={{ fontSize: 13, lineHeight: 1.9 }}>
              <b>{siteName(done.siteId)}</b><br />{done.service}<br />Date: {done.date} · {done.people} pilgrim(s)<br />
              {done.guide && <>Guide: {done.guide}<br /></>}Total to pay via {pay}: <b>{money(done.amount)}</b>
            </div>
            <div className="x-qr" aria-label="Booking QR placeholder" />
          </div>
          <div className="x-row" style={{ marginTop: 18 }}>
            <button className="x-btn gold" disabled={busy} onClick={() => { setErr(""); setBusy(true); startPayment(done.id); }}>Complete payment</button>
            <Link className="x-btn" to={`/dashboard/bookings/${done.id}`}>View booking details</Link>
            <Link className="x-btn ghost" to="/dashboard/bookings">All bookings</Link>
            <button className="x-btn ghost" onClick={() => window.print()}><Printer size={14} /> Print receipt</button>
          </div>
        </div>
      ) : (
        <div className="x-two">
          <div className="x-card">
            {step === 0 && <>
              <label className="x-field"><span>Sacred site</span><select value={siteId} onChange={(e) => { setSiteId(e.target.value); setServiceId(""); }}>{siteList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
              <div className="x-field"><span>Service</span>
                {services.length === 0 && <div className="x-empty">No online services for this site yet.</div>}
                {services.map((s) => <div key={s.id} className={`x-opt ${serviceId === s.id ? "on" : ""}`} onClick={() => setServiceId(s.id)} role="radio" aria-checked={serviceId === s.id} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setServiceId(s.id)}><div><b>{s.name}</b><br /><small>{s.type} · {s.duration}</small></div><b>{money(s.price)}</b></div>)}
              </div>
              <div className="x-grid g2">
                <label className="x-field"><span>Date</span><input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
                <label className="x-field"><span>Number of pilgrims</span><input type="number" min="1" max="50" value={people} onChange={(e) => setPeople(Math.max(1, Math.min(50, +e.target.value || 1)))} /></label>
              </div>
              {avail?.remaining != null && <p role="status" style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 600, color: avail.remaining === 0 ? "#a12a2a" : "#1d6b35" }}>{avail.remaining === 0 ? "Fully booked on this date. Please choose another date." : `${avail.remaining} place(s) left on this date`}</p>}
              <label className="x-field"><span>Add a certified guide (optional)</span><select value={guideId} onChange={(e) => setGuideId(e.target.value)}><option value="">No guide</option>{guides.map((g) => <option key={g.id} value={g.id}>{g.name} · {g.kind}</option>)}</select><small>Guide fee {money(db.settings.guideFee)} per booking.</small></label>
            </>}
            {step === 1 && <>
              <label className="x-field"><span>Name(s) for the sankalpa</span><textarea rows={2} value={d.names} onChange={(e) => setD({ ...d, names: e.target.value })} placeholder="One name per line" /></label>
              <div className="x-grid g2">
                <label className="x-field"><span>Gotra (if known)</span><input value={d.gotra} onChange={(e) => setD({ ...d, gotra: e.target.value })} /></label>
                <label className="x-field"><span>Contact phone</span><input value={d.phone} onChange={(e) => setD({ ...d, phone: e.target.value })} /></label>
              </div>
              <label className="x-field"><span>Intention / special requests</span><textarea rows={3} value={d.sankalpa} onChange={(e) => setD({ ...d, sankalpa: e.target.value })} placeholder="e.g. wheelchair access, senior pilgrim, livestream" /></label>
            </>}
            {step === 2 && <>
              <div className="x-field"><span>Payment method</span>
                {[["esewa", "eSewa"], ["khalti", "Khalti"]].map(([v, l]) => <div key={v} className={`x-opt ${pay === v ? "on" : ""}`} onClick={() => setPay(v)} role="radio" aria-checked={pay === v} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setPay(v)}><b>{l}</b><small>Secure payment page opens next</small></div>)}
              </div>
              <div className="x-demo">After you continue, you will be sent to the payment gateway. The amount is calculated by our server and checked with the gateway before your booking is marked paid.</div>
            </>}
            <div className="x-row" style={{ justifyContent: "space-between", marginTop: 10 }}>
              <button className="x-btn ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
              {step < 2 ? <button className="x-btn" onClick={next}>Continue</button> : <button className="x-btn gold" disabled={busy} onClick={pay_}>{busy ? "Please wait…" : `Pay ${money(total)} & submit`}</button>}
            </div>
          </div>
          <aside className="x-sum">
            <h3 style={{ marginTop: 0 }}>Summary</h3>
            <div><span>Site</span><b>{siteName(siteId)}</b></div>
            <div><span>Service</span><b>{service?.name || "—"}</b></div>
            <div><span>Date</span><b>{date || "—"}</b></div>
            <div><span>Offering ({people} × {money(service?.price || 0)})</span><b>{money(offering)}</b></div>
            {guide && <div><span>Guide ({guide.name})</span><b>{money(guideFee)}</b></div>}
            <div><span>Platform fee ({db.settings.platformFee}%)</span><b>{money(fee)}</b></div>
            <div className="tot"><span>Total</span><span>{money(total)}</span></div>
          </aside>
        </div>
      )}
    </div></div>
  );
}
