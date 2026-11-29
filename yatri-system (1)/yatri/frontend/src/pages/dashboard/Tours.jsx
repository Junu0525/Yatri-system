import { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { PageHead, Card, Table, Badge, Tabs } from "../../components/ui";
import { api } from "../../api";

export function PilgrimTours() {
  const { db, user } = useApp();
  const reqs = db.tourRequests.filter((r) => r.email === user.email);
  const asks = db.inquiries.filter((r) => r.email === user.email);
  return <>
    <PageHead title="Tour Requests" sub="Circuit tours you requested and questions you sent." action={<Link className="x-btn" to="/plan-visits">Browse circuits</Link>} />
    <Card title="Tour bookings"><Table rows={reqs} empty="No tour requests yet. Open a circuit and use Book Your Tour." cols={[
      { h: "Ref", k: "id" }, { h: "Circuit", r: (r) => <Link className="x-link" to={`/circuit/${r.circuitId}`}>{r.circuit}</Link> }, { h: "Place", k: "place" }, { h: "Date", k: "date" }, { h: "Travelers", k: "travelers" }, { h: "Duration", k: "duration" }, { h: "Status", r: (r) => <Badge>{r.status}</Badge> }]} /></Card>
    <div style={{ height: 16 }} />
    <Card title="Questions sent"><Table rows={asks} empty="No inquiries yet." cols={[{ h: "Ref", k: "id" }, { h: "Circuit", k: "circuit" }, { h: "Question", k: "message" }, { h: "Sent", k: "created" }, { h: "Status", r: (r) => <Badge>{r.status}</Badge> }]} /></Card>
  </>;
}

const TOUR_STATUS = ["New", "Contacted", "Quoted", "Confirmed", "Closed"];
const ASK_STATUS = ["New", "Replied", "Closed"];

export function AdminTours() {
  const { db, run, refresh } = useApp();
  const [tab, setTab] = useState("Tour bookings");
  const key = tab === "Tour bookings" ? "tourRequests" : "inquiries";
  const rows = db[key];
  const setStatus = (r, status) => run(async () => {
    await api(`/admin/${tab === "Tour bookings" ? "tour-requests" : "inquiries"}/${r.id}`, { method: "PATCH", body: { status } });
    await refresh("tours", "audit");
  }, `${r.id} marked ${status}`);
  const pick = (r) => <select value={r.status} onChange={(e) => setStatus(r, e.target.value)}>{(tab === "Tour bookings" ? TOUR_STATUS : ASK_STATUS).map((s) => <option key={s}>{s}</option>)}</select>;
  return <>
    <PageHead title="Tour Requests" sub={`${db.tourRequests.filter((r) => r.status === "New").length} new tour requests · ${db.inquiries.filter((r) => r.status === "New").length} new inquiries`} />
    <Tabs tabs={["Tour bookings", "Inquiries"]} value={tab} onChange={setTab} />
    <Card>{tab === "Tour bookings"
      ? <Table rows={rows} empty="No tour requests yet." cols={[{ h: "Ref", k: "id" }, { h: "Circuit", k: "circuit" }, { h: "Place", k: "place" }, { h: "Date", k: "date" }, { h: "Travelers", k: "travelers" }, { h: "Transport", k: "transport" }, { h: "Contact", r: (r) => `${r.name} · ${r.contact}` }, { h: "Status", r: pick }]} />
      : <Table rows={rows} empty="No inquiries yet." cols={[{ h: "Ref", k: "id" }, { h: "Circuit", k: "circuit" }, { h: "Message", k: "message" }, { h: "Contact", k: "contact" }, { h: "Sent", k: "created" }, { h: "Status", r: pick }]} />}</Card>
  </>;
}
