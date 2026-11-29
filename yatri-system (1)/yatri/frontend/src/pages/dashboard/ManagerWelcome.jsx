import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, Clock, Wallet, Star, Landmark } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { api } from "../../api";
import { money } from "../../data/mock";
import { PageHead, StatCard, Card, Badge } from "../../components/ui";

// Overview shown to a Site Manager who has signed up but has no approved site yet.
export function ManagerWelcome() {
  const { user } = useApp();
  const [app, setApp] = useState(undefined);
  useEffect(() => {
    let off = false;
    api("/applications/site/mine").then((a) => { if (!off) setApp(a); }).catch(() => { if (!off) setApp(null); });
    return () => { off = true; };
  }, []);

  let body;
  if (app === undefined) body = <p style={{ margin: 0 }}>Loading…</p>;
  else if (app?.status === "Pending") body = <>
    <p style={{ marginTop: 0 }}>Your application <b>{app.id}</b> for <b>{app.name}</b> is with our team <Badge>Pending</Badge></p>
    <p style={{ margin: 0, color: "#766d66", fontSize: 13 }}>An admin will verify your registration and we will email <b>{user.email}</b> once it is decided. Your tools open here as soon as it is approved.</p>
  </>;
  else if (app?.status === "Approved") body = <>
    <p style={{ margin: "0 0 16px" }}>Good news: <b>{app.name}</b> has been approved <Badge>Approved</Badge></p>
    <button className="x-btn" onClick={() => window.location.assign("/manager")}>Open my full dashboard</button>
  </>;
  else body = <>
    <p style={{ margin: "0 0 16px" }}>{app?.status === "Rejected" ? <>Your last application for <b>{app.name}</b> could not be verified. Please check your registration details and apply again.</> : "Your account is ready. List your temple, monastery or shrine to start receiving bookings. An admin verifies your registration before the listing goes live."}</p>
    <Link className="x-btn" to="/manager/apply"><Landmark size={14} /> List Your Site</Link>
  </>;

  return <>
    <PageHead title={`Welcome, ${(user.name || "").split(" ")[0] || "Site Manager"}`} sub="Site manager overview" />
    <div className="x-grid g4" style={{ marginBottom: 20 }}>
      <StatCard icon={Clock} label="Pending requests" value={0} />
      <StatCard icon={CalendarCheck} label="Total bookings" value={0} />
      <StatCard icon={Wallet} label="Gross revenue" value={money(0)} />
      <StatCard icon={Star} label="Average rating" value="—" />
    </div>
    <Card title="Get your site listed">{body}</Card>
  </>;
}
