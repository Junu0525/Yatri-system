import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Send, Plus, ArrowLeft, MessageCircle, Search } from "lucide-react";
import { api } from "../../api";
import { useApp } from "../../context/AppContext";
import { PageHead, Modal } from "../../components/ui";

const roleLabel = { pilgrim: "Pilgrim", guide: "Guide", manager: "Site Manager" };
const sub = (u) => (u.role === "manager" && u.site ? `Site Manager · ${u.site}` : roleLabel[u.role] || u.role);
const when = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString([], { day: "numeric", month: "short" });
};

function NewChat({ onPick, onClose }) {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState(null);
  useEffect(() => {
    let off = false;
    const t = setTimeout(() => {
      api(`/messages/contacts?q=${encodeURIComponent(q)}`).then((r) => { if (!off) setRows(r); }).catch(() => { if (!off) setRows([]); });
    }, 200);
    return () => { off = true; clearTimeout(t); };
  }, [q]);
  return (
    <Modal title="New message" onClose={onClose}>
      <label className="x-field"><span><Search size={12} /> Search by name</span><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a name" /></label>
      <div className="x-chat-picker">
        {rows === null ? <div className="x-empty">Loading…</div>
          : rows.length === 0 ? <div className="x-empty">No one to message yet. Guides and listed site managers appear here, and pilgrims appear after they book with you.</div>
          : rows.map((c) => (
            <button type="button" key={c.id} className="x-chat-row" onClick={() => onPick(c.id)}>
              <span className="x-chat-av">{c.name[0]}</span>
              <span className="x-chat-meta"><b>{c.name}</b><small>{sub(c)}</small></span>
            </button>
          ))}
      </div>
    </Modal>
  );
}

// Two-way chat between pilgrims, guides and site managers. Used in all three dashboards.
export default function Messages() {
  const { toast } = useApp();
  const [params, setParams] = useSearchParams();
  const [threads, setThreads] = useState(null);
  const [active, setActive] = useState(null); // { user, canSend, messages }
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [picker, setPicker] = useState(false);
  const activeId = useRef(null);
  const listRef = useRef(null);

  const loadThreads = () => api("/messages/threads").then(setThreads).catch(() => setThreads((t) => t || []));
  const openChat = async (id) => {
    try {
      const d = await api(`/messages/with/${id}`);
      activeId.current = d.user.id; setActive(d); setPicker(false); loadThreads();
    } catch (e) { toast(e.message); }
  };

  useEffect(() => {
    loadThreads();
    const to = params.get("to");
    if (to) { openChat(to); setParams({}, { replace: true }); }
    const t = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      loadThreads();
      if (activeId.current) api(`/messages/with/${activeId.current}`).then((d) => setActive((cur) => (cur && cur.user.id === d.user.id ? d : cur))).catch(() => {});
    }, 8000);
    return () => clearInterval(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const count = active?.messages.length;
  useEffect(() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; }, [count, active?.user.id]);

  const send = async (e) => {
    e?.preventDefault();
    const body = text.trim();
    if (!body || busy || !active) return;
    setBusy(true);
    try {
      const m = await api(`/messages/with/${active.user.id}`, { method: "POST", body: { body } });
      setActive((a) => ({ ...a, messages: [...a.messages, m] })); setText(""); loadThreads();
    } catch (x) { toast(x.message); }
    setBusy(false);
  };

  return <>
    <PageHead title="Messages" sub="Chat with pilgrims, guides and site managers." action={<button className="x-btn" onClick={() => setPicker(true)}><Plus size={14} /> New message</button>} />
    <div className={`x-chat ${active ? "open" : ""}`}>
      <aside className="x-chat-list">
        {threads === null ? <div className="x-empty">Loading…</div>
          : threads.length === 0 ? <div className="x-empty">No conversations yet. Press “New message” to start one.</div>
          : threads.map((t) => (
            <button key={t.id} className={`x-chat-row ${active?.user.id === t.id ? "on" : ""}`} onClick={() => openChat(t.id)}>
              <span className="x-chat-av">{t.name[0]}</span>
              <span className="x-chat-meta"><b>{t.name}</b><small>{sub(t)}</small><em>{t.last}</em></span>
              {t.unread > 0 && <span className="x-chat-badge">{t.unread}</span>}
            </button>
          ))}
      </aside>
      <section className="x-chat-pane">
        {!active ? <div className="x-chat-blank"><MessageCircle size={34} /><p>Select a conversation, or start a new one.</p></div> : <>
          <header>
            <button className="x-chat-back" onClick={() => { activeId.current = null; setActive(null); }} aria-label="Back"><ArrowLeft size={16} /></button>
            <span className="x-chat-av">{active.user.name[0]}</span>
            <div><b>{active.user.name}</b><small>{sub(active.user)}</small></div>
          </header>
          <div className="x-chat-msgs" ref={listRef}>
            {active.messages.length === 0 && <p className="x-chat-hint">No messages yet. Say namaste 🙏</p>}
            {active.messages.map((m) => <div key={m.id} className={`x-bub ${m.mine ? "me" : ""}`}><p>{m.body}</p><time>{when(m.at)}</time></div>)}
          </div>
          {active.canSend
            ? <form className="x-chat-send" onSubmit={send}>
                <textarea rows={1} value={text} maxLength={1000} placeholder="Write a message…" onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
                <button className="x-btn" disabled={busy || !text.trim()} aria-label="Send"><Send size={14} /></button>
              </form>
            : <div className="x-chat-note">You can't send new messages in this chat.</div>}
        </>}
      </section>
    </div>
    {picker && <NewChat onPick={openChat} onClose={() => setPicker(false)} />}
  </>;
}
