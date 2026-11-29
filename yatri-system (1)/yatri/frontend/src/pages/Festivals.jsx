import { useState } from "react";
import { festivals } from "../data/extra";
import "./Extra.css";

const TABS = [["all", "All"], ["hindu", "Hindu"], ["buddhist", "Buddhist"]];

export default function Festivals() {
  const [tab, setTab] = useState("all");
  const list = festivals.filter((f) => tab === "all" || f.kind === tab);
  return (
    <>
      <section className="ex-hero" style={{ "--ex-img": "url(/images/boudhanath.jpg)" }}>
        <div className="x-wrap">
          <div className="ex-eyebrow">Festival Calendar</div>
          <h1>Plan around auspicious days</h1>
          <p>Major pilgrimage festivals through the year, so you can book early at the busiest sites.</p>
        </div>
      </section>
      <div className="ex-body"><div className="x-wrap">
        <div className="ex-note">Festival dates follow the lunar calendar and change every year, so only the usual month is shown. Confirm the exact date with the temple committee.</div>
        <div className="x-tabs">
          {TABS.map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}
        </div>
        {list.map((f) => (
          <article className="ex-fest" key={f.name}>
            <div className="m">{f.month}</div>
            <div>
              <h3>{f.name}</h3>
              <p>{f.text}</p>
              <span className="x-badge mute">{f.site}</span>
            </div>
          </article>
        ))}
      </div></div>
    </>
  );
}
