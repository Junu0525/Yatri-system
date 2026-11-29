import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import { LogOut, Menu, Bell, X, Home } from "lucide-react";
import { useApp, homeFor } from "../context/AppContext";
import { api } from "../api";

export default function DashboardLayout({ role, title, items }) {
  const { user, logout, db, ready } = useApp();
  const [open, setOpen] = useState(false);
  const [chatUnread, setChatUnread] = useState(0);
  const { pathname } = useLocation();
  useEffect(() => {
    if (!user || user.role === "admin") return undefined;
    let off = false;
    const tick = () => { if (document.visibilityState === "visible") api("/messages/unread").then((r) => { if (!off) setChatUnread(r.unread); }).catch(() => {}); };
    tick();
    const t = setInterval(tick, 20000);
    return () => { off = true; clearInterval(t); };
  }, [user, pathname]);
  if (!ready) return <div className="x-empty" style={{ margin: 40 }}>Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />;
  const unread = db.notifications.filter((n) => n.role === role && !n.read).length;
  const base = items[0].to;
  return (
    <div className="x-dash">
      <aside className={`x-side ${open ? "open" : ""}`}>
        <Link to="/" className="x-brand"><strong>Digital Religious Tourism</strong><small>{title}</small></Link>
        <nav>
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === base} onClick={() => setOpen(false)}><Icon size={16} />{label}{to.endsWith("/messages") && chatUnread > 0 && <b className="x-nav-badge">{chatUnread}</b>}</NavLink>
          ))}
        </nav>
        <Link to="/" className="x-side-foot"><Home size={15} /> Back to website</Link>
      </aside>
      <div className="x-main">
        <header className="x-top">
          <button className="x-burger" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
          <span className="x-top-title">{title}</span>
          <div className="x-top-right">
            <NavLink to={`${base}/notifications`} className="x-bell" aria-label="Notifications"><Bell size={18} />{unread > 0 && <b>{unread}</b>}</NavLink>
            <span className="x-user"><i>{user.name[0]}</i>{user.name.split(" (")[0]}</span>
            <button className="x-logout" onClick={logout}><LogOut size={15} /> Logout</button>
          </div>
        </header>
        <div className="x-content"><Outlet /></div>
      </div>
    </div>
  );
}
