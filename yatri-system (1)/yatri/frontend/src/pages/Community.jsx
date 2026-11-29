import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, MessageCircle, Users, Star, Send, ThumbsUp, MessageSquare, ShieldCheck, ChevronRight, CircleHelp, Plus, X, CheckCircle2 } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { api, ago } from "../api";
import { useApp } from "../context/AppContext";
import "./Community.css";

const testimonials = [
  {
    initials: "SM", name: "S. Meenakshi Sundaram", place: "Pashupatinath • Tamil Nadu",
    quote: "Booking our morning Rudrabhisheka token connected us directly to a trusted resident Bhatta priest. Everything occurred strictly per Shastric customs with peaceful ease.", color: "rose"
  },
  {
    initials: "VP", name: "Vikram & Pushpa Patel", place: "Muktinath Dham • Ahmedabad",
    quote: "Found two wonderful companions to share a 4×4 from Pokhara to Jomsom. Verified dal bhat bookings ensured my 74-year-old mother bathed peacefully at Muktinath without distress.", color: "gold"
  },
  {
    initials: "TC", name: "Tenzin Choedon", place: "Boudhanath • Kathmandu",
    quote: "The Ask a Scholar forum answered our doubts on dawn Kora etiquette and butter lamp offerings within hours. An invaluable sanctuary for reverent practice.", color: "sage"
  }
];

export const toCard = (d) => ({ ...d, updated: `Updated ${ago(d.updatedAt)}` });

function Community() {
  const { user, toast } = useApp();
  const nav = useNavigate();
  const loc = useLocation();
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("All Topics");
  const [activeTab, setActiveTab] = useState("trending");
  const [showDiscussion, setShowDiscussion] = useState(false);
  const [discussionTitle, setDiscussionTitle] = useState("");
  const [discussionBody, setDiscussionBody] = useState("");
  const [question, setQuestion] = useState("");
  const [questionSent, setQuestionSent] = useState(false);
  const [pledged, setPledged] = useState(false);
  const [circles, setCircles] = useState([]);
  const [localDiscussions, setLocalDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);

  const needLogin = useCallback(() => { toast("Please log in to do that."); nav("/login", { state: { from: loc.pathname } }); }, [toast, nav, loc.pathname]);
  const load = useCallback(async () => {
    const [d, c] = await Promise.all([api("/community/discussions").catch(() => []), api("/community/circles").catch(() => [])]);
    setLocalDiscussions(d.map(toCard)); setCircles(c); setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load, user?.id]);

  const filteredDiscussions = useMemo(() => localDiscussions.filter((item) => {
    const matchesTab = activeTab === "all" || item.type === activeTab || (activeTab === "trending" && item.trending);
    const matchesTopic = topic === "All Topics" || item.category.toLowerCase().includes(topic.toLowerCase());
    const matchesSearch = `${item.title} ${item.body} ${item.category}`.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesTopic && matchesSearch;
  }), [localDiscussions, activeTab, topic, search]);

  const submitDiscussion = async (event) => {
    event.preventDefault();
    if (!discussionTitle.trim() || !discussionBody.trim()) return;
    if (!user) return needLogin();
    try {
      await api("/community/discussions", { method: "POST", body: { title: discussionTitle.trim(), body: discussionBody.trim(), type: "trending" } });
      setDiscussionTitle(""); setDiscussionBody(""); setShowDiscussion(false); setActiveTab("trending"); setTopic("All Topics");
      toast("Discussion posted"); load();
    } catch (e) { toast(e.message); }
  };

  const submitQuestion = async (event) => {
    event.preventDefault();
    if (!question.trim()) return;
    if (!user) return needLogin();
    try { await api("/community/scholar-questions", { method: "POST", body: { question: question.trim() } }); setQuestionSent(true); setQuestion(""); }
    catch (e) { toast(e.message); }
  };

  const toggleVote = async (id) => {
    if (!user) return needLogin();
    try {
      const v = await api(`/community/discussions/${id}/vote`, { method: "POST" });
      setLocalDiscussions((l) => l.map((d) => (d.id === id ? { ...d, voted: v.voted, votes: v.votes } : d)));
    } catch (e) { toast(e.message); }
  };
  const toggleJoin = async (c) => {
    if (!user) return needLogin();
    try {
      await api(`/community/circles/${c.id}/join`, { method: c.joined ? "DELETE" : "POST" });
      setCircles((l) => l.map((x) => (x.id === c.id ? { ...x, joined: !c.joined, members: x.members + (c.joined ? -1 : 1) } : x)));
    } catch (e) { toast(e.message); }
  };

  return (
    <div className="community-page">
      <section className="community-hero">
        <div className="community-hero-inner">
          <span className="community-eyebrow"><i /> HIMALAYAN DEVOTEE SANGHA</span>
          <h1>Connect with <span>Fellow Pilgrims</span></h1>
          <p>A serene sacred circle to exchange Himalayan pilgrimage experiences, seek guidance<br className="community-desktop-break" /> from verified scholars, and journey together in devotion.</p>
          <div className="community-hero-actions">
            <button className="community-primary" onClick={() => setShowDiscussion(true)}><MessageCircle size={14} /> + Start a Discussion</button>
            <a className="community-secondary" href="#devotee-circles"><CircleHelp size={13} /> Browse Circles</a>
          </div>
          <div className="community-searchbar">
            <Search size={16} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search discussions, questions, holy routes, or rituals..." aria-label="Search community discussions" />
            {search && <button onClick={() => setSearch("")} aria-label="Clear search"><X size={14} /></button>}
          </div>
          <div className="community-topic-filters">
            {["All Topics", "Rituals & Puja", "High-Altitude Advice", "Solo Pilgrims", "Yatra Companions"].map((item) => (
              <button key={item} className={topic === item ? "active" : ""} onClick={() => setTopic(item)}>{item}</button>
            ))}
          </div>
        </div>
      </section>

      <section className="community-stats" aria-label="Community statistics">
        <div className="community-stat"><strong>18,400+</strong><span>Active Pilgrims &amp; Seekers</span></div>
        <div className="community-stat"><strong>340+</strong><span>Verified Pujaris &amp; Scholars</span></div>
        <div className="community-stat"><strong>1,250</strong><span>Devotee Yatra Groups</span></div>
        <div className="community-stat"><strong>99.8%</strong><span>Dharma Authenticity Verified</span></div>
      </section>

      <section className="community-testimonials">
        <div className="community-container">
          <div className="community-section-heading">
            <div><span className="community-overline">● VOICES OF PILGRIMS</span><h2>Devotee Reflections &amp; Experiences</h2></div>
            <p>Authentic reviews from registered Himalayan seekers</p>
          </div>
          <div className="community-review-grid">
            {testimonials.map((review) => <article className="community-review-card" key={review.name}>
              <div className="community-stars" aria-label="5 out of 5 stars">{[1,2,3,4,5].map((star) => <Star key={star} size={12} fill="currentColor" />)}</div>
              <p>“{review.quote}”</p>
              <div className="community-review-user"><span className={`community-avatar ${review.color}`}>{review.initials}</span><div><strong>{review.name}</strong><small>{review.place}</small></div></div>
            </article>)}
          </div>
        </div>
      </section>

      <section className="community-forum">
        <div className="community-container community-forum-layout">
          <div className="community-main-column">
            <div className="community-tabs" role="tablist" aria-label="Discussion categories">
              <button role="tab" aria-selected={activeTab === "trending"} className={activeTab === "trending" ? "active" : ""} onClick={() => setActiveTab("trending")}>Trending Discussions</button>
              <button role="tab" aria-selected={activeTab === "qa"} className={activeTab === "qa" ? "active" : ""} onClick={() => setActiveTab("qa")}>Ask a Scholar Q&amp;A</button>
              <button role="tab" aria-selected={activeTab === "companions"} className={activeTab === "companions" ? "active" : ""} onClick={() => setActiveTab("companions")}>Yatra Companions</button>
              <button role="tab" aria-selected={activeTab === "all"} className={activeTab === "all" ? "active" : ""} onClick={() => setActiveTab("all")}>All</button>
            </div>
            <div className="community-discussion-list">
              {loading ? <div className="community-no-results"><span>Loading discussions…</span></div> : filteredDiscussions.length ? filteredDiscussions.map((item) => <article className="community-discussion-card" key={item.id}>
                <div className="community-discussion-top"><span className={`community-category-tag ${item.category.toLowerCase().replace(/[^a-z]+/g, "-")}`}>{item.category}</span><small>{item.updated} · by {item.author}</small></div>
                <h3><Link to={`/community/${item.id}`} style={{color:"inherit"}}>{item.title}</Link></h3>
                <p>{item.body}</p>
                <div className="community-discussion-footer">
                  <div><button className={item.voted ? "voted" : ""} onClick={() => toggleVote(item.id)}><ThumbsUp size={12} /> {item.votes} Upvotes</button><span><MessageSquare size={12} /> {item.replies} Replies</span></div>
                  <Link className="community-text-action" to={`/community/${item.id}`}>{item.action} <ChevronRight size={13} /></Link>
                </div>
              </article>) : <div className="community-no-results"><Search size={22} /><strong>No discussions found</strong><span>Try another topic or search phrase.</span><button onClick={() => { setSearch(""); setTopic("All Topics"); setActiveTab("all"); }}>Clear filters</button></div>}
            </div>
          </div>

          <aside className="community-sidebar">
            <div className="community-side-card community-scholar-card">
              <h3><Users size={16} /> Ask a Temple Scholar</h3>
              <p>Receive scriptural clarification on puja vidhi, auspicious timings, or pilgrimage protocols from verified Guthi scholars.</p>
              {questionSent ? <div className="community-success"><CheckCircle2 size={17} /> Your question was sent to our scholars. When answered, it appears under Ask a Scholar Q&amp;A.</div> : <form onSubmit={submitQuestion}>
                <textarea value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about rituals, customs, or yatra advice..." rows={3} required />
                <button type="submit" className="community-primary">Submit Question <Send size={12} /></button>
              </form>}
            </div>
            <div className="community-side-card" id="devotee-circles">
              <div className="community-side-heading"><h3>Devotee Circles</h3><span>{circles.length} active</span></div>
              <div className="community-circle-list">
                {circles.map((circle) => <div className="community-circle" key={circle.id}><div><strong>{circle.name}</strong><small>{circle.members.toLocaleString()} members</small></div><button className={circle.joined ? "joined" : ""} onClick={() => toggleJoin(circle)}>{circle.joined ? "Joined" : "Join"}</button></div>)}
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="community-pledge-section">
        <div className="community-container">
          <div className="community-pledge">
            <div><span className="community-overline"><ShieldCheck size={12} /> SANGHA ETHICS &amp; DHARMA</span><h2>The Sacred Pilgrim Pledge</h2><p>This platform is consecrated for spiritual support, mutual care (Loka Sangraha), and respectful dialogue.<br className="community-desktop-break" /> Unapproved commercial touting and sectarian intolerance are strictly prohibited to maintain Himalayan<br className="community-desktop-break" /> sanctuary peace.</p></div>
            <button className={pledged ? "community-pledged" : "community-gold-button"} onClick={() => setPledged((value) => !value)}>{pledged ? <><CheckCircle2 size={14} /> Pledge Confirmed</> : "Confirm Pilgrim Pledge"}</button>
          </div>
        </div>
      </section>

      {showDiscussion && <div className="community-modal-backdrop" onClick={() => setShowDiscussion(false)}>
        <section className="community-modal" role="dialog" aria-modal="true" aria-labelledby="community-modal-title" onClick={(event) => event.stopPropagation()}>
          <button className="community-modal-close" onClick={() => setShowDiscussion(false)} aria-label="Close"><X size={18} /></button>
          <span className="community-overline">HIMALAYAN DEVOTEE SANGHA</span><h2 id="community-modal-title">Start a Discussion</h2><p>Share a question, experience or useful pilgrimage tip with fellow devotees.</p>
          <form onSubmit={submitDiscussion}><label>Discussion title<input value={discussionTitle} onChange={(event) => setDiscussionTitle(event.target.value)} placeholder="What would you like to discuss?" required /></label><label>Your message<textarea value={discussionBody} onChange={(event) => setDiscussionBody(event.target.value)} placeholder="Add details to help the community understand..." rows={5} required /></label><button className="community-primary" type="submit"><Plus size={14} /> Publish Discussion</button></form>
        </section>
      </div>}
    </div>
  );
}

export default Community;
