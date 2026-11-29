import { useState } from "react";
import { Link } from "react-router-dom";
import { liveStreams, timetable } from "../data/extra";
import "./Extra.css";

export default function LiveDarshan() {
  const [id, setId] = useState(liveStreams[0].id);
  const cur = liveStreams.find((s) => s.id === id);
  return (
    <>
      <section className="ex-hero" style={{ "--ex-img": "url(/images/aarti-live.jpg)" }}>
        <div className="x-wrap">
          <div className="ex-eyebrow">Live Digital Darshan</div>
          <h1>Join the aarti from wherever you are</h1>
          <p>Watch daily aarti and rituals from Nepal's sacred sites, and request a puja in your name.</p>
        </div>
      </section>
      <div className="ex-body"><div className="x-wrap">
        <div className="x-demo" style={{ marginBottom: 18 }}>Demo: streams are placeholders until temples connect their live feeds.</div>
        <div className="ex-live">
          <div className="ex-player" style={{ backgroundImage: `url(${cur.image})` }}>
            <span className="ex-livebadge">● LIVE</span>
            <div className="ex-player-c">
              <small>{cur.time}</small>
              <h2>{cur.title}</h2>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "#fbeeee" }}>{cur.sub}</p>
              <Link className="x-btn gold" to={`/book?site=${cur.siteId}`}>Book a puja here</Link>
            </div>
          </div>
          <div className="ex-streams">
            {liveStreams.map((s) => (
              <button key={s.id} className={`ex-stream ${s.id === id ? "on" : ""}`} onClick={() => setId(s.id)}>
                <img src={s.image} alt="" />
                <span><strong>{s.title}</strong><small>{s.time}</small></span>
              </button>
            ))}
          </div>
        </div>
        <h2 className="ex-h2" style={{ marginTop: 40 }}>Today's aarti timetable</h2>
        <div className="x-card">
          {timetable.map((t) => (
            <div className="ex-time" key={t.name + t.place}>
              <b>{t.time}</b>
              <span>{t.name}<small>{t.place} • NPT</small></span>
            </div>
          ))}
        </div>
      </div></div>
    </>
  );
}
