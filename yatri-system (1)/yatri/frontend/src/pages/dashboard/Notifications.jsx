import { Bell } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { PageHead } from "../../components/ui";
import { api } from "../../api";

export default function Notifications({ role }) {
  const { db, run, refresh } = useApp();
  const list = db.notifications.filter((n) => n.role === role);
  const markAll = () => run(async () => { await api("/notifications/read-all", { method: "PATCH" }); await refresh("notifications"); });
  const mark = markAll;
  return <>
    <PageHead title="Notifications" sub={`${list.filter((n) => !n.read).length} unread`} action={<button className="x-btn ghost" onClick={markAll}>Mark all as read</button>} />
    <div className="x-list">{list.length === 0 && <div className="x-empty">You're all caught up.</div>}
      {list.map((n) => <div className="x-item" key={n.id} style={{ background: n.read ? "#fff" : "#fff8e8" }}><Bell size={16} /><div className="grow"><strong style={{ fontWeight: n.read ? 400 : 700 }}>{n.text}</strong><small>{n.time}</small></div>{!n.read && <button className="x-btn ghost sm" onClick={() => mark(n.id)}>Mark read</button>}</div>)}</div>
  </>;
}
