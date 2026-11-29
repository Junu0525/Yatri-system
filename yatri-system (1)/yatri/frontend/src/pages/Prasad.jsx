import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { siteName, money } from "../data/mock";
import { prasadKits } from "../data/extra";
import "./Extra.css";

export default function Prasad() {
  const { db } = useApp();
  return (
    <>
      <section className="ex-hero" style={{ "--ex-img": "url(/images/prasad-pashupati.jpg)" }}>
        <div className="x-wrap">
          <div className="ex-eyebrow">Prasad Seva</div>
          <h1>Authentic Prasad, from the temple to your home</h1>
          <p>Consecrated offerings prepared by the temple committees and dispatched securely. Choose a kit, pick a date, and the temple confirms your order.</p>
        </div>
      </section>
      <div className="ex-body"><div className="x-wrap">
        <h2 className="ex-h2">Available offerings</h2>
        <div className="ex-grid">
          {prasadKits.map((k) => {
            const svc = db.services.find((s) => s.id === k.serviceId);
            return (
              <article className="ex-card" key={k.serviceId}>
                <img src={k.image} alt={k.name} />
                <div className="ex-card-b">
                  <h3>{k.name}</h3>
                  <p>{k.text}</p>
                  <p><Link className="x-link" to={`/site/${k.siteId}`}>{siteName(k.siteId)}</Link></p>
                  <div className="ex-meta">
                    <span className="ex-price">{svc ? money(svc.price) : "—"}</span>
                    <Link className="x-btn sm" to={`/book?site=${k.siteId}&service=${k.serviceId}`}>Order</Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <div className="ex-steps">
          <div><strong>1. Choose a kit</strong>Select the temple offering you want to receive.</div>
          <div><strong>2. Add details</strong>Enter the name for the sankalpa and your contact number.</div>
          <div><strong>3. Temple confirms</strong>The site manager confirms the order. Track it in your dashboard.</div>
        </div>
      </div></div>
    </>
  );
}
