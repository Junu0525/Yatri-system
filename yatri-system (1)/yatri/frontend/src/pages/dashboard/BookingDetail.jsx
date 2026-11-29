import { Link, useNavigate, useParams } from "react-router-dom";
import { Printer, ArrowLeft } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { siteName, money } from "../../data/mock";
import { api, payBooking } from "../../api";
import { PageHead, Card, Badge } from "../../components/ui";

const FLOW = ["Submitted", "Confirmed", "Completed"];
const at = { Pending: 0, Confirmed: 1, Completed: 2 };

export default function BookingDetail() {
  const { id } = useParams();
  const { db, user, run, refresh, toast } = useApp();
  const nav = useNavigate();
  const b = db.bookings.find((x) => x.id === id && x.email === user.email);
  if (!b) return <><PageHead title="Booking not found" /><Card><p className="x-lead">We could not find this booking in your account.</p><Link className="x-btn" to="/dashboard/bookings">Back to bookings</Link></Card></>;
  const closed = ["Cancelled", "Rejected"].includes(b.status);
  const step = at[b.status] ?? 0;
  const cancel = () => { if (!window.confirm(`Cancel booking ${b.id}?${b.paymentStatus === "Paid" ? " The amount you paid will be refunded." : ""}`)) return; run(async () => { await api(`/bookings/${b.id}/status`, { method: "PATCH", body: { status: "Cancelled" } }); await refresh("bookings", "notifications"); }, "Booking cancelled"); };
  const rows = [["Site", siteName(b.siteId)], ["Service", b.service], ["Date", b.date], ["Pilgrims", b.people], ["Booked on", b.created], b.guide && ["Guide", `${b.guide}${b.guideStatus ? ` (${b.guideStatus})` : ""}`], b.names && ["Names for sankalpa", b.names], b.gotra && ["Gotra", b.gotra], b.phone && ["Contact", b.phone], b.sankalpa && ["Requests", b.sankalpa], ["Payment", `${b.payment || "Not started"} · ${b.paymentStatus}`]].filter(Boolean);
  return <>
    <PageHead title={`Booking ${b.id}`} sub="Receipt and progress" action={<div className="x-row"><button className="x-btn ghost" onClick={() => nav("/dashboard/bookings")}><ArrowLeft size={14} /> Back</button><button className="x-btn ghost" onClick={() => window.print()}><Printer size={14} /> Print</button></div>} />
    <Card title="Progress">
      {closed ? <p style={{ margin: 0 }}><Badge>{b.status}</Badge> This booking is closed.{b.refundStatus === "Pending" && ` Your refund of ${money(b.refundAmount)} is being processed.`}{b.refundStatus === "Refunded" && ` ${money(b.refundAmount)} has been refunded to you.`}{!b.refundStatus && b.paymentStatus !== "Paid" && " No payment was taken."}</p> :
        <div className="x-steps" style={{ marginBottom: 0 }}>{FLOW.map((s, i) => <span key={s} className={i <= step ? "on" : ""}>{i + 1}. {s}</span>)}</div>}
    </Card>
    <div className="x-grid g2" style={{ marginTop: 16 }}>
      <Card title="Details"><div style={{ fontSize: 14, lineHeight: 2 }}>{rows.map(([k, v]) => <div key={k} className="x-row" style={{ justifyContent: "space-between", gap: 16 }}><span style={{ color: "#6b6259" }}>{k}</span><b style={{ textAlign: "right" }}>{v}</b></div>)}</div></Card>
      <Card title="Payment summary"><div style={{ fontSize: 14, lineHeight: 2 }}>
        {b.fee !== undefined && <>
          <div className="x-row" style={{ justifyContent: "space-between" }}><span>Offering</span><b>{money(b.offering)}</b></div>
          {b.guideFee > 0 && <div className="x-row" style={{ justifyContent: "space-between" }}><span>Guide fee</span><b>{money(b.guideFee)}</b></div>}
          <div className="x-row" style={{ justifyContent: "space-between" }}><span>Platform fee</span><b>{money(b.fee)}</b></div></>}
        <div className="x-row" style={{ justifyContent: "space-between", borderTop: "1px solid #e8dfd2", marginTop: 6, paddingTop: 6 }}><span>Total</span><b>{money(b.amount)}</b></div>
        <div className="x-row" style={{ marginTop: 14 }}>
          {b.paymentStatus !== "Paid" && ["Pending", "Confirmed"].includes(b.status) && <button className="x-btn gold" onClick={() => payBooking(b.id, b.payment === "khalti" ? "khalti" : "esewa").catch((e) => toast(e.message))}>Pay now</button>}
          {["Pending", "Confirmed"].includes(b.status) && <button className="x-btn danger" onClick={cancel}>Cancel booking</button>}
          {b.status === "Completed" && <Link className="x-btn" to="/dashboard/reviews">Write a review</Link>}
        </div></div></Card>
    </div>
  </>;
}
