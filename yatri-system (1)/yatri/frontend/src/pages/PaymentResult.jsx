import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import { api } from "../api";
import { useApp } from "../context/AppContext";
import { siteName, money } from "../data/mock";

export default function PaymentResult({ status }) {
  const { ready, user, refresh } = useApp();
  const [q] = useSearchParams();
  const [b, setB] = useState(null);
  const bookingId = q.get("booking");
  useEffect(() => {
    if (!ready || !user || !bookingId) return;
    api(`/bookings/${bookingId}`).then(setB).catch(() => setB(null));
    refresh("bookings", "notifications");
  }, [ready, user, bookingId, refresh]);
  const ok = status === "success";
  return (
    <div className="x-page"><div className="x-wrap" style={{ maxWidth: 560 }}>
      <div className="x-card" style={{ textAlign: "center" }}>
        {ok ? <CheckCircle2 size={48} color="#1d6b35" /> : <XCircle size={48} color="#9b1c1c" />}
        <h1 style={{ marginBottom: 6 }}>{ok ? "Payment received" : "Payment not completed"}</h1>
        <p className="x-lead">{ok ? "Thank you. Your booking is waiting for the temple to confirm it." : "No money was taken. You can try again, or choose another payment method."}</p>
        {ok && b && <div className="x-receipt" style={{ margin: "16px auto", textAlign: "left" }}>
          <b>{b.id}</b><br />{siteName(b.siteId)} · {b.service}<br />Date: {b.date} · {b.people} pilgrim(s)<br />{b.paymentStatus === "Paid" ? "Paid" : "Payment status: " + b.paymentStatus}: <b>{money(b.amount)}</b>
        </div>}
        {ok && !b && <p className="x-lead">{user ? "We could not find that booking." : "Please log in to see your booking."} Check <Link className="x-link" to="/dashboard/bookings">My bookings</Link>.</p>}
        <div className="x-row" style={{ justifyContent: "center", marginTop: 14 }}>
          {ok ? <>{b && <Link className="x-btn" to={`/dashboard/bookings/${b.id}`}>View booking</Link>}<Link className="x-btn ghost" to="/explore-sites">Explore more sites</Link></>
            : <><Link className="x-btn" to={`/book?site=${q.get("site") || ""}&service=${q.get("service") || ""}`}>Try again</Link><Link className="x-btn ghost" to="/help">Contact support</Link></>}
        </div>
      </div>
    </div></div>
  );
}
