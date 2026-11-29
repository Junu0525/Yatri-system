import { useState } from "react";
import { X } from "lucide-react";

export const PageHead = ({ title, sub, action }) => (
  <div className="x-head"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>{action}</div>
);

export const StatCard = ({ icon: Icon, label, value, note }) => (
  <article className="x-stat"><span className="x-stat-i">{Icon && <Icon size={18} />}</span><div><small>{label}</small><strong>{value}</strong>{note && <em>{note}</em>}</div></article>
);

const tone = { Confirmed: "ok", Completed: "ok", Approved: "ok", Active: "ok", Resolved: "ok", Pending: "warn", Open: "warn", Cancelled: "bad", Rejected: "bad", Suspended: "bad", New: "warn", Contacted: "mute", Accepted: "ok", Paid: "ok", Declined: "bad", Failed: "bad", Dismissed: "mute", Removed: "bad" };
export const Badge = ({ children }) => <span className={`x-badge ${tone[children] || "mute"}`}>{children}</span>;

export function Table({ cols, rows, empty = "Nothing here yet.", pageSize = 15 }) {
  const [page, setPage] = useState(1);
  if (!rows.length) return <div className="x-empty">{empty}</div>;
  const pages = Math.ceil(rows.length / pageSize), cur = Math.min(page, pages);
  const start = (cur - 1) * pageSize, shown = rows.slice(start, start + pageSize);
  return (
    <div className="x-table-wrap"><table className="x-table">
      <thead><tr>{cols.map((c) => <th key={c.h}>{c.h}</th>)}</tr></thead>
      <tbody>{shown.map((r, i) => <tr key={r.id || start + i}>{cols.map((c) => <td key={c.h}>{c.r ? c.r(r) : r[c.k]}</td>)}</tr>)}</tbody>
    </table>
      {pages > 1 && <nav className="x-row" aria-label="Table pages" style={{ justifyContent: "space-between", marginTop: 12, fontSize: 13 }}>
        <span>Showing {start + 1}–{start + shown.length} of {rows.length}</span>
        <div className="x-row"><button type="button" className="x-btn ghost sm" disabled={cur === 1} onClick={() => setPage(cur - 1)}>Previous</button>
          <span>Page {cur} of {pages}</span>
          <button type="button" className="x-btn ghost sm" disabled={cur === pages} onClick={() => setPage(cur + 1)}>Next</button></div>
      </nav>}
    </div>
  );
}

export const Card = ({ title, action, children, className = "" }) => (
  <section className={`x-card ${className}`}>{(title || action) && <div className="x-card-h"><h3>{title}</h3>{action}</div>}{children}</section>
);

export function Modal({ title, onClose, children }) {
  return (
    <div className="x-backdrop" onClick={onClose}>
      <div className="x-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="x-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <h2>{title}</h2>{children}
      </div>
    </div>
  );
}

export const Field = ({ label, children, hint }) => <label className="x-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;

export const Tabs = ({ tabs, value, onChange }) => (
  <div className="x-tabs" role="tablist">{tabs.map((t) => <button key={t} role="tab" aria-selected={value === t} className={value === t ? "on" : ""} onClick={() => onChange(t)}>{t}</button>)}</div>
);

export const Bars = ({ data }) => {
  const max = Math.max(...data.map((d) => d.v), 1);
  return <div className="x-bars">{data.map((d) => <div key={d.l}><i style={{ height: `${(d.v / max) * 100}%` }} title={d.v} /><small>{d.l}</small></div>)}</div>;
};

export const Stars = ({ n }) => <span className="x-stars" aria-label={`${n} of 5`}>{"★".repeat(n)}{"☆".repeat(5 - n)}</span>;
