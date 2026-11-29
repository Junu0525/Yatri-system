import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { MapPin, Clock, ShieldCheck, Phone } from "lucide-react";
import { api } from "../api";
import { siteContent, resolveSiteKey } from "../data/siteContent";
import "./SiteDetails.css";

// Turns a site that only exists in the database (for example a newly approved
// site) into the same shape as the built-in content.
function fromBackend(s) {
  const p = s.profile || {};
  return {
    name: s.name,
    eyebrow: "Sacred Pilgrimage",
    location: s.location,
    image: s.image || "/images/hero.jpg",
    tagline: (p.description || "").slice(0, 140),
    history: p.description ? [p.description] : ["The site manager has not added a description yet."],
    timings: [{ name: "Opening hours", time: p.timings || "05:00 – 21:00", note: "Please confirm on arrival." }],
    guidelines: [["Temple rules", p.rules || "Modest attire. No photography inside the sanctum."]],
  };
}

export default function SiteDetails() {
  const { id } = useParams();
  const key = resolveSiteKey(id);
  const realId = key || id; // the id the backend knows
  const [live, setLive] = useState(null); // data from the backend, if any
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let off = false;
    setLive(null); setLoaded(false);
    api(`/sites/${realId}`).then((s) => { if (!off) setLive(s); }).catch(() => {}).finally(() => { if (!off) setLoaded(true); });
    window.scrollTo(0, 0);
    return () => { off = true; };
  }, [realId]);

  let site = key ? siteContent[key] : null;
  if (!site && live) site = fromBackend(live);

  if (!site) {
    return (
      <div className="sd-missing">
        <h1>{loaded ? "Site not found" : "Loading…"}</h1>
        {loaded && <><p>We could not find a site called “{id}”.</p><Link to="/explore-sites" className="sd-btn">Explore all sites</Link></>}
      </div>
    );
  }

  // The Book button shows only when the backend knows this site.
  const bookable = !!live;

  return (
    <div className="sd-page">
      <section className="sd-hero" style={{ backgroundImage: `url(${site.image})` }}>
        <div className="sd-hero-shade" />
        <div className="sd-wrap sd-hero-in">
          <span className="sd-pill">{site.eyebrow}</span>
          <h1>{site.name}</h1>
          <p className="sd-sub">{site.tagline}</p>
          <p className="sd-loc"><MapPin size={15} /> {site.location}</p>
        </div>
      </section>

      <div className="sd-wrap sd-body">
        <div className="sd-main">
          <article className="sd-card">
            <span className="sd-eyebrow">SACRED PILGRIMAGE</span>
            <h2>Spiritual Significance &amp; History</h2>
            {site.history.map((t, i) => <p key={i}>{t}</p>)}
            {site.deity && (
              <dl className="sd-facts">
                <div><dt>Primary deity</dt><dd>{site.deity}</dd></div>
                {site.tradition && <div><dt>Tradition</dt><dd>{site.tradition}</dd></div>}
              </dl>
            )}
          </article>

          <article className="sd-card">
            <h2 className="sd-h-icon"><Clock size={18} /> Darshan &amp; Aarti Timings</h2>
            <ul className="sd-times">
              {site.timings.map((t) => (
                <li key={t.name}>
                  <div><strong>{t.name}</strong><small>{t.note}</small></div>
                  <span>{t.time}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="sd-card">
            <h2 className="sd-h-icon"><ShieldCheck size={18} /> Pilgrim Guidelines</h2>
            <ul className="sd-rules">
              {site.guidelines.map(([title, text]) => (
                <li key={title}><strong>{title}:</strong> {text}</li>
              ))}
            </ul>
          </article>
        </div>

        <aside className="sd-side">
          <div className="sd-card sd-book">
            <span className="sd-eyebrow">PEACEFUL PILGRIMAGE</span>
            <h3>Reserve Darshan Pass</h3>
            {bookable ? (
              <>
                <p>Arrange guided darshan, priest offerings and respectful assistance.</p>
                <Link to={`/book?site=${realId}`} className="sd-btn full">Book Darshan</Link>
              </>
            ) : (
              <p>Online booking is not open for this site yet. You can still plan your visit and find a guide.</p>
            )}
            <Link to="/guides" className="sd-btn ghost full">Find a guide</Link>
            <small className="sd-help"><Phone size={12} /> Need a guide or a priest? <Link to="/guides">Browse guides</Link></small>
          </div>
        </aside>
      </div>
    </div>
  );
}