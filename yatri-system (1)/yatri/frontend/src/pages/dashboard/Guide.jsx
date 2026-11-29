import { useEffect, useState } from "react";
import { CalendarCheck, CheckCircle2, Clock, Wallet } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { siteName, money } from "../../data/mock";
import { api } from "../../api";
import { PageHead, StatCard, Card, Table, Badge, Tabs, Field } from "../../components/ui";

const useGuide = () => {
  const a = useApp();
  const mine = a.db.bookings;
  const who = (b) => b.pilgrim || b.email;
  return { ...a, mine, who };
};
const gs = (b) => b.guideStatus || "Pending";

export function GuideHome() {
  const { mine, user } = useGuide();
  const pending = mine.filter((b) => gs(b) === "Pending" && b.status !== "Cancelled");
  const accepted = mine.filter((b) => gs(b) === "Accepted" && b.status !== "Cancelled");
  const done = mine.filter((b) => b.status === "Completed");
  return <>
    <PageHead title={`Namaste, ${user.name.split(" ").slice(0, 2).join(" ")}`} sub="Your guide requests at a glance." />
    <div className="x-grid g4" style={{ marginBottom: 20 }}>
      <StatCard icon={Clock} label="New requests" value={pending.length} />
      <StatCard icon={CalendarCheck} label="Accepted" value={accepted.length} />
      <StatCard icon={CheckCircle2} label="Completed" value={done.length} />
      <StatCard icon={Wallet} label="Guide fees earned" value={money(done.filter((b) => gs(b) === "Accepted").reduce((n, b) => n + (b.guideFee || 0), 0))} note="Completed bookings" />
    </div>
    <Card title="Waiting for your reply">
      {pending.length === 0 ? <div className="x-empty">No new requests.</div> : <div className="x-list">{pending.slice(0, 4).map((b) => <div className="x-item" key={b.id}><div className="grow"><strong>{b.service}</strong><small>{siteName(b.siteId)} · {b.date} · {b.people} pilgrim(s)</small></div><Badge>Pending</Badge></div>)}</div>}
    </Card>
  </>;
}

export function GuideRequests() {
  const { mine, run, refresh, who } = useGuide();
  const [tab, setTab] = useState("All");
  const rows = mine.filter((b) => tab === "All" || (tab === "Pending" ? gs(b) === "Pending" : tab === "Accepted" ? gs(b) === "Accepted" : gs(b) === "Declined"));
  const reply = (b, v) => run(async () => { await api(`/bookings/${b.id}/guide-response`, { method: "PATCH", body: { response: v } }); await refresh("bookings", "notifications"); }, `Request ${v.toLowerCase()}`);
  return <>
    <PageHead title="Guide Requests" sub="Accept or decline pilgrims who chose you as their guide." />
    <Tabs tabs={["All", "Pending", "Accepted", "Declined"]} value={tab} onChange={setTab} />
    <Card><Table rows={rows} empty="No requests in this view." cols={[
      { h: "ID", k: "id" }, { h: "Pilgrim", r: (b) => who(b) }, { h: "Site", r: (b) => siteName(b.siteId) }, { h: "Service", k: "service" }, { h: "Date", k: "date" }, { h: "People", k: "people" },
      { h: "Your reply", r: (b) => <Badge>{gs(b)}</Badge> },
      { h: "", r: (b) => gs(b) === "Pending" && b.status !== "Cancelled" ? <div className="x-row"><button className="x-btn sm" onClick={() => reply(b, "Accepted")}>Accept</button><button className="x-btn danger sm" onClick={() => reply(b, "Declined")}>Decline</button></div> : null }]} /></Card>
  </>;
}

export function GuideProfile() {
  const { user, run, refreshUser } = useGuide();
  const [f, setF] = useState({ bio: user.bio || "", langs: user.langs || "", available: user.available !== false, specialty: "", dakshina: "", place: "", escort: false, remote: false });
  useEffect(() => {
    api("/guides/me/profile").then((p) => setF((x) => ({ ...x, bio: p.bio || "", langs: p.languages || "", available: p.available !== false, specialty: p.specialty || "", dakshina: p.dakshina || "", place: p.place || "", escort: !!p.escort, remote: !!p.remote }))).catch(() => {});
  }, []);
  const save = (e) => { e.preventDefault(); run(async () => { await api("/guides/me/profile", { method: "PATCH", body: f }); await refreshUser(); }, "Guide profile saved"); };
  return <>
    <PageHead title="Guide Profile" sub="This is what pilgrims see on your public guide page." />
    <Card><form onSubmit={save} style={{ maxWidth: 560 }}>
      <Field label="About you and your services"><textarea rows={5} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></Field>
      <Field label="Languages"><input value={f.langs} onChange={(e) => setF({ ...f, langs: e.target.value })} /></Field>
      <Field label="Specialization"><input value={f.specialty} onChange={(e) => setF({ ...f, specialty: e.target.value })} placeholder="e.g. Rudrabhisheka, Pitru Tarpan" /></Field>
      <Field label="Place"><input value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} placeholder="e.g. Pashupatinath, Kathmandu" /></Field>
      <Field label="Dakshina (your fee)"><input value={f.dakshina} onChange={(e) => setF({ ...f, dakshina: e.target.value })} placeholder="e.g. NPR 1,500 per puja" /></Field>
      <label className="x-row" style={{ fontSize: 14, marginBottom: 10 }}><input type="checkbox" checked={f.escort} onChange={(e) => setF({ ...f, escort: e.target.checked })} /> I can escort seniors and families</label>
      <label className="x-row" style={{ fontSize: 14, marginBottom: 10 }}><input type="checkbox" checked={f.remote} onChange={(e) => setF({ ...f, remote: e.target.checked })} /> I offer remote video sankalpa</label>
      <label className="x-row" style={{ fontSize: 14, marginBottom: 14 }}><input type="checkbox" checked={f.available} onChange={(e) => setF({ ...f, available: e.target.checked })} /> I am available for new bookings</label>
      <button className="x-btn">Save profile</button>
    </form></Card>
  </>;
}

export function GuideMessages() {
  const { run } = useGuide();
  const [rows, setRows] = useState([]);
  const [tab, setTab] = useState("New");
  const [ready, setReady] = useState(false);
  const load = () => api("/guides/me/messages").then((r) => { setRows(r); setReady(true); }).catch(() => setReady(true));
  useEffect(() => { load(); }, []);
  const mark = (m, status) => run(async () => { await api(`/guides/me/messages/${m.id}`, { method: "PATCH", body: { status } }); await load(); }, `Marked ${status.toLowerCase()}`);
  const shown = rows.filter((m) => tab === "All" || m.status === tab);
  return <>
    <PageHead title="Messages" sub="Pilgrims who contacted you from your guide page." />
    <Tabs tabs={["New", "Replied", "Closed", "All"]} value={tab} onChange={setTab} />
    {!ready ? <div className="x-empty">Loading…</div> : shown.length === 0 ? <div className="x-empty">No messages in this view.</div> :
      <div className="x-list">{shown.map((m) => <div className="x-card" key={m.id}>
        <div className="x-row" style={{ justifyContent: "space-between" }}><strong>{m.name}</strong><Badge>{m.status}</Badge></div>
        <small><a href={`mailto:${m.email}`}>{m.email}</a>{m.phone ? <> · <a href={`tel:${m.phone}`}>{m.phone}</a></> : null} · {String(m.created).slice(0, 10)}</small>
        <p style={{ fontSize: 14, whiteSpace: "pre-wrap" }}>{m.message}</p>
        <div className="x-row">{m.status !== "Replied" && <button className="x-btn sm" onClick={() => mark(m, "Replied")}>Mark replied</button>}
          {m.status !== "Closed" && <button className="x-btn ghost sm" onClick={() => mark(m, "Closed")}>Close</button>}
          {m.status !== "New" && <button className="x-btn ghost sm" onClick={() => mark(m, "New")}>Reopen</button>}</div>
      </div>)}</div>}
  </>;
}

export function GuideQuestions() {
  const { run } = useGuide();
  const [rows, setRows] = useState([]);
  const [text, setText] = useState({});
  const load = () => api("/community/scholar-questions").then(setRows).catch(() => {});
  useEffect(() => { load(); }, []);
  const answer = (q) => run(async () => { await api(`/community/scholar-questions/${q.id}/answer`, { method: "PATCH", body: { answer: text[q.id] } }); await load(); }, "Answer published");
  return <>
    <PageHead title="Scholar Questions" sub="Answer pilgrims' questions. Your answer appears in the community Q&A." />
    <div className="x-list">{rows.length === 0 && <div className="x-empty">No open questions.</div>}
      {rows.map((q) => <div className="x-card" key={q.id}><strong>{q.asker}</strong><p style={{ fontSize: 14 }}>{q.question}</p>
        <textarea className="x-input" rows={3} placeholder="Write your answer" value={text[q.id] || ""} onChange={(e) => setText({ ...text, [q.id]: e.target.value })} />
        <button className="x-btn sm" style={{ marginTop: 10 }} disabled={!(text[q.id] || "").trim()} onClick={() => answer(q)}>Publish answer</button></div>)}</div>
  </>;
}
