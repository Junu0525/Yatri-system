import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ThumbsUp } from "lucide-react";
import { api, ago } from "../api";
import { useApp } from "../context/AppContext";

export default function DiscussionDetails() {
  const { id } = useParams();
  const { user, toast } = useApp();
  const [item, setItem] = useState(null);
  const [state, setState] = useState("loading");
  const [text, setText] = useState("");

  const load = useCallback(() => api(`/community/discussions/${id}`).then((d) => { setItem(d); setState("ok"); }).catch(() => setState("missing")), [id]);
  useEffect(() => { setState("loading"); load(); }, [load, user?.id]);

  if (state === "loading") return <div className="x-page"><div className="x-wrap"><div className="x-empty">Loading…</div></div></div>;
  if (!item) return <div className="x-page"><div className="x-wrap"><div className="x-card"><h1>Discussion not found</h1><Link className="x-btn" to="/community">Back to community</Link></div></div></div>;

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try { await api(`/community/discussions/${id}/replies`, { method: "POST", body: { text: text.trim() } }); setText(""); toast("Reply posted"); load(); }
    catch (err) { toast(err.message); }
  };
  const vote = async () => {
    if (!user) return toast("Please log in to upvote.");
    try { const v = await api(`/community/discussions/${id}/vote`, { method: "POST" }); setItem({ ...item, voted: v.voted, votes: v.votes }); }
    catch (err) { toast(err.message); }
  };
  const report = async () => {
    const reason = window.prompt("Why are you reporting this post?");
    if (!reason) return;
    try { await api(`/community/discussions/${id}/report`, { method: "POST", body: { reason } }); toast("Thank you. Our moderators will review it."); }
    catch (err) { toast(err.message); }
  };
  return (
    <div className="x-page"><div className="x-wrap" style={{ maxWidth: 820 }}>
      <p style={{ fontSize: 12 }}><Link to="/community">Community</Link> / {item.category}</p>
      <div className="x-card">
        <span className="x-chip">{item.category}</span>
        <h1 style={{ fontSize: 26 }}>{item.title}</h1>
        <small style={{ color: "#766d66" }}>Updated {ago(item.updatedAt)} · by {item.author}</small>
        <p className="x-lead" style={{ marginTop: 12 }}>{item.body}</p>
        <div className="x-row">
          <button className={`x-btn sm ${item.voted ? "" : "ghost"}`} onClick={vote}><ThumbsUp size={13} /> {item.votes} Upvotes</button>
          {user && <button className="x-btn ghost sm" onClick={report}>Report</button>}
        </div>
      </div>
      <div className="x-card" style={{ marginTop: 16 }}>
        <h3>{item.replyList.length} Replies</h3>
        {item.replyList.map((r) => <div className="x-reply" key={r.id}><strong>{r.author}{r.role === "guide" ? " · Scholar" : ""}</strong><p>{r.text}</p></div>)}
        {user ? (
          <form onSubmit={send} style={{ marginTop: 14 }}><textarea className="x-input" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a respectful reply…" /><button className="x-btn" style={{ marginTop: 10 }}>Post reply</button></form>
        ) : <p><Link className="x-link" to="/login" state={{ from: `/community/${id}` }}>Log in</Link> to reply.</p>}
      </div>
    </div></div>
  );
}
