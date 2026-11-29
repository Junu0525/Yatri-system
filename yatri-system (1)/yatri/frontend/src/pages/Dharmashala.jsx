import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { siteList, siteName, money } from "../data/mock";
import { dharmashalaInfo } from "../data/extra";
import "./Extra.css";

export default function Dharmashala() {
  const { db } = useApp();
  const [site, setSite] = useState("all");
  const stays = useMemo(
    () => db.services.filter((s) => s.type === "Dharmashala Stay" && s.active && (site === "all" || s.siteId === site)),
    [db.services, site]
  );
  const staySites = [...new Set(db.services.filter((s) => s.type === "Dharmashala Stay").map((s) => s.siteId))];
  return (
    <>
      <section className="ex-hero" style={{ "--ex-img": "url(/images/muktinath.jpg)" }}>
        <div className="x-wrap">
          <div className="ex-eyebrow">Dharmashala Reservations</div>
          <h1>Simple, sacred stays near the temple</h1>
          <p>Reserve a pilgrim room run by the temple committee. Prices are set by each site and shown before you pay.</p>
        </div>
      </section>
      <div className="ex-body"><div className="x-wrap">
        <div className="x-tabs">
          <button className={site === "all" ? "on" : ""} onClick={() => setSite("all")}>All sites</button>
          {staySites.map((id) => (
            <button key={id} className={site === id ? "on" : ""} onClick={() => setSite(id)}>{siteName(id)}</button>
          ))}
        </div>
        {stays.length === 0 ? <div className="x-empty">No stays available for this site yet.</div> : (
          <div className="ex-grid">
            {stays.map((s) => {
              const info = siteList.find((x) => x.id === s.siteId);
              return (
                <article className="ex-card" key={s.id}>
                  <img src={info?.image} alt={info?.name} />
                  <div className="ex-card-b">
                    <h3>{s.name}</h3>
                    <p><Link className="x-link" to={`/site/${s.siteId}`}>{info?.name}</Link> • {info?.location}</p>
                    <p>{dharmashalaInfo[s.siteId]}</p>
                    <div className="ex-meta">
                      <span className="ex-price">{money(s.price)} <small style={{ fontWeight: 400, color: "#766d66" }}>/ {s.duration}</small></span>
                      <Link className="x-btn sm" to={`/book?site=${s.siteId}&service=${s.id}`}>Reserve</Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <div className="ex-steps">
          <div><strong>Respect the space</strong>Dharmashalas are shared pilgrim spaces. Keep quiet hours and follow temple rules.</div>
          <div><strong>Plan for altitude</strong>Rooms at Muktinath and Tengboche are cold. Carry warm layers.</div>
          <div><strong>Pay after confirmation</strong>Book online and pay with eSewa or Khalti. The temple confirms your request.</div>
        </div>
      </div></div>
    </>
  );
}
