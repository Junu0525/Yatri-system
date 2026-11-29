import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Phone, Mail, MessageCircle } from "lucide-react";
import { useApp } from "../context/AppContext";

const docs = {
  terms: ["Terms of Service", "Last updated: November 2026", [
    ["Using the platform", "You may browse sites and guides without an account. Booking, posting and dashboards require a verified account. You are responsible for the accuracy of the details you submit."],
    ["Bookings and offerings", "Prices are set with each temple committee or registered guide. Temple offerings and the platform fee are shown separately before payment. A booking is confirmed only after the site manager accepts it."],
    ["Cancellations", "Pilgrims may cancel a pending or confirmed booking from their dashboard. Refund timing follows the policy shown for each service."],
    ["Community conduct", "Commercial touting, harassment and sectarian intolerance are prohibited. Moderators may remove content or suspend accounts."],
    ["Limitation", "Religious ceremonies remain under the authority of the relevant temple or monastery. The platform facilitates access and information only."]]],
  privacy: ["Privacy Policy", "Last updated: November 2026", [
    ["What we collect", "Account details (name, email, mobile), booking details (sankalpa names, dates), and community posts you publish."],
    ["How we use it", "To process bookings, notify you, verify guides and sites, and keep the community safe. We do not sell personal data."],
    ["Sharing", "Booking details are shared only with the temple or guide you book. Payment providers receive what they need to process payment."],
    ["Your choices", "You can edit your profile, delete saved data from your dashboard, and request account deletion through the Help Center."]]],
  cookies: ["Cookies Policy", "Last updated: November 2026", [
    ["Essential storage", "We store your sign-in session and preferences in your browser so the site works."],
    ["Analytics", "Optional, anonymous usage statistics help us improve pages. You can decline them."],
    ["Managing cookies", "You can clear or block cookies in your browser settings; some features may stop working."]]],
};

const faqs = [
  ["How do I book a puja or darshan?", "Open a sacred site, choose a service and date, enter pilgrim details and pay. The temple then confirms your booking."],
  ["Is the platform approved by temple authorities?", "Each listing shows its verification status and the committee responsible. Check the listing before booking."],
  ["How much of my offering reaches the temple?", "The offering and the platform fee are itemised before payment, and every booking has a receipt."],
  ["Can I cancel a booking?", "Yes. Open Dashboard → My Bookings and cancel a pending or confirmed booking."],
  ["How are guides verified?", "Guthi registration, lineage or monastery certificates and safety credentials are reviewed by our verification team."],
  ["Is it safe at high altitude?", "High-altitude guides carry pulse oximeters and emergency communication. Always acclimatize and follow guide advice."],
];

export default function Legal({ page }) {
  const { toast } = useApp();
  const [open, setOpen] = useState(0);
  if (page === "faq") return (
    <div className="x-page"><div className="x-wrap" style={{ maxWidth: 820 }}>
      <h1>Frequently Asked Questions</h1><p className="x-lead" style={{ marginBottom: 20 }}>Can't find your answer? Visit the <Link className="x-link" to="/help">Help Center</Link>.</p>
      <div className="x-list">{faqs.map(([q, a], i) => <div className="x-card" key={q} style={{ padding: 0 }}>
        <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} style={{ width: "100%", textAlign: "left", background: "none", border: 0, padding: 18, display: "flex", justifyContent: "space-between", cursor: "pointer", font: "600 14px Inter", color: "#5a0a12" }}>{q}<ChevronDown size={16} /></button>
        {open === i && <p className="x-lead" style={{ padding: "0 18px 18px", margin: 0 }}>{a}</p>}</div>)}</div>
    </div></div>
  );
  if (page === "help") return (
    <div className="x-page"><div className="x-wrap">
      <h1>Help Center</h1><p className="x-lead" style={{ marginBottom: 20 }}>Our Kathmandu Seva desk helps with bookings, accessibility needs and emergencies.</p>
      <div className="x-grid g3" style={{ marginBottom: 20 }}>
        {[[Phone, "Call", "+977 1-000-0000"], [MessageCircle, "WhatsApp", "+977 98-0000-0000"], [Mail, "Email", "help@mokshayatra.example"]].map(([I, t, v]) => <div className="x-card" key={t}><I size={20} color="#7a0a0e" /><h3>{t}</h3><p className="x-lead" style={{ margin: 0 }}>{v}</p></div>)}</div>
      <form className="x-card" style={{ maxWidth: 620 }} onSubmit={(e) => { e.preventDefault(); e.target.reset(); toast("Message sent to Seva Desk (demo)"); }}>
        <h3>Send us a message</h3>
        <label className="x-field"><span>Name</span><input required /></label><label className="x-field"><span>Email</span><input type="email" required /></label>
        <label className="x-field"><span>Topic</span><select><option>Booking</option><option>Guide verification</option><option>Accessibility</option><option>Other</option></select></label>
        <label className="x-field"><span>Message</span><textarea rows={4} required /></label><button className="x-btn">Send</button></form>
    </div></div>
  );
  const [title, updated, sections] = docs[page];
  return (
    <div className="x-page"><div className="x-wrap">
      <div className="x-doc"><h1>{title}</h1><small style={{ color: "#766d66" }}>{updated}. Draft text for demonstration; have it reviewed before launch.</small>
        {sections.map(([h, t]) => <section key={h}><h2>{h}</h2><p>{t}</p></section>)}</div>
    </div></div>
  );
}
