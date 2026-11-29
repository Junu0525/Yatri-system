import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, HeartHandshake, Landmark, HandHeart, CircleCheck, ChevronDown } from "lucide-react";
import "./AboutUs.css";

const values = [
  { icon: Landmark, title: "Honest Rituals", text: "Ritual information is shared with care, respect, and guidance from recognized religious practitioners." },
  { icon: HandHeart, title: "Giving Back", text: "The platform encourages support for local communities, heritage care, and traditional knowledge." },
];
const promises = [
  ["I", "No Pressure, No Overcharging", "No surprise fees. Offerings and puja items have clear prices, agreed with each temple committee."],
  ["II", "Real Priests, Real Traditions", "Ceremonies are performed only by traditionally trained priests and ordained monks where credentials are verified."],
  ["III", "Caring for the Mountains", "Every offering aims to encourage plastic-free travel, trail cleanups, and responsible visits wherever possible."],
];
const steps = [
  { icon: Landmark, title: "Connected to Every Shrine", text: "Each shrine's details are checked against official records, priest availability, local darshan times, and festival dates shared directly from the local board." },
  { icon: HandHeart, title: "Your Puja, Done Right", text: "Share the customs and costs for your sankalpa. A hereditary priest performs the ceremony, and you can choose a private livestream or have prasad sent to you." },
  { icon: ShieldCheck, title: "Safe Mountain Journeys", text: "High-altitude treks to Gosainkunda, Damodar Kunda, and Muktinath come with certified sherpa guides, oxygen checkpoints, and a link to emergency helicopter rescue." },
  { icon: HeartHandshake, title: "Your Offering, Fully Honest", text: "Every rupee of ritual offering goes to temples and registered priests. We run an own voluntary donations and publish our accounts every quarter." },
];
const partners = [
  ["GS", "Guthi Sansthan Nepal", "Statutory Temple Trust Authority"],
  ["NRB", "Nepal Tourism Board", "Spiritual & Pilgrimage Wing Partner"],
  ["HC", "Heritage Council Federation", "Kathmandu, Patan & Bhaktapur Sanghas"],
  ["HA", "Himalayan Rescue Association", "Alpine Pilgrimage Medical Safety Listing"],
];
const faqs = [
  ["Is this platform officially approved by temple authorities in Nepal?", "The platform aims to work with temple committees, heritage bodies, and registered local partners. Please check each site's listed authority and verification details before making a booking."],
  ["Where does my offering go?", "Offerings and service fees should be itemized before confirmation. Payments intended for a temple or priest are recorded separately from platform service charges."],
  ["How do you stop sacred places from becoming commercial?", "We focus on respectful access, transparent pricing, visitor guidance, and local rules. Religious ceremonies remain under the authority of the relevant temple or monastery."],
  ["Can I trust that temples and priests approve of this platform?", "Each listing should show its current verification status and the organization or committee responsible for confirming it. Contact the listed authority if you need confirmation."],
  ["How are priests and guides verified?", "Check each guide's listed Guthi registration and credentials. Ceremonies are performed only by traditionally trained priests and ordained monks whose lineage has been reviewed."],
  ["How much of my donation reaches the priest?", "The amount and any applicable service fee should be shown before payment. Request a receipt and consult the temple or priest directly if the breakdown is unclear."],
  ["Will visiting through this platform make the temples more crowded or commercial?", "The platform encourages responsible visiting, respect for local capacity, and following temple schedules and visitor rules."],
];

export default function AboutUs() {
  const [openFaq, setOpenFaq] = useState(-1);
  return <main className="au-page">
    <div className="au-breadcrumb"><span>⌂ Home</span><span>/</span><b>About Us</b><span className="au-trust"><i/> Sacred Custodianship • Guthi Sansthan & Nepal Heritage Trust Partner</span></div>

    <section className="au-hero au-wrap">
      <div className="au-hero-copy">
        <span className="au-eyebrow"><ShieldCheck size={12}/> TRUSTED BY NEPAL'S TEMPLES & HERITAGE BODIES</span>
        <h1>Preserving Nepal’s <em>Sacred Traditions</em> &amp; Connecting Global Pilgrims</h1>
        <p>Digital Religious Tourism is Nepal's national home for pilgrimage. We support the priests and monks who keep these traditions alive, and we give every visitor honest, respectful, and safe access to the Himalayan holy sites.</p>
        <div className="au-actions"><a className="au-btn primary" href="#our-story">Our Story &amp; Values</a><a className="au-btn light" href="#accountability">Our Accountability</a></div>
      </div>
      <figure className="au-hero-image"><img src="/images/pashupatinath.jpg" alt="Pashupatinath temple illuminated at night"/><figcaption><small>Living Heritage</small><strong>“Sanctity is not preserved by distance, but by reverence and transparency.”</strong><span>Council of Himalayan Temple Custodians</span></figcaption></figure>
    </section>

    <section className="au-stats"><div className="au-wrap au-stat-grid">{[["248 +","Sacred Sites","Surveyed, mapped, and protected as heritage"],["650 +","Verified Guides","Priests, lamas, and mountain sherpas"],["100 +","Offering Go Direct","Sent straight to temples and priests"],["14 +","Centuries of Tradition","Rituals passed down and carefully recorded"]].map(([n,t,d])=><article key={t}><strong>{n}</strong><b>{t}</b><span>{d}</span></article>)}</div></section>

    <section className="au-story au-wrap" id="our-story">
      <div className="au-story-copy"><span className="au-eyebrow">OUR STORY</span><h2>Honoring Old Traditions,<br/><em>The Modern Way</em></h2>
        <p>For thousands of years, pilgrims have walked to Nepal's holy places: the sacred fires of Pashupatinath, the windy bells of Muktinath, the peaceful birthplace garden at Lumbini, and the glacial lakes of Gosainkunda. But as tourism grew, so did the problems: middlemen, inflated ritual prices, dangerous climbs without guides, and a widening gap between visitors and the families who have cared for these places for generations.</p>
        <p>So senior monks, the Guthi Sansthan, and heritage leaders created Digital Religious Tourism Nepal as a public-interest trust. We remove unofficial middlemen, set fair standard rates for temple rituals, and check in with mountain pilgrims by satellite. Every darshan, homa, or high-altitude yatra booked here is safe, sincere, and good for the community.</p>
        <div className="au-values">{values.map(({icon:Icon,title,text})=><article key={title}><span><Icon size={17}/></span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </div>
      <aside className="au-promise" id="accountability"><span className="au-eyebrow">OUR PROMISE</span><h2>Three Promises to Every Pilgrim</h2><p>The values behind every booking, every ritual, and every guide.</p>
        {promises.map(([num,title,text])=><article key={num}><b>{num}</b><div><strong>{title}</strong><span>{text}</span></div></article>)}
        <small>Endorsed by 48 Monastic Chapters <CircleCheck size={12}/></small>
      </aside>
    </section>

    <section className="au-process au-wrap"><div className="au-centered"><span className="au-eyebrow">BUILT ON TRUST</span><h2>How Digital Religious Tourism Operates</h2><p>A simple, non-commercial system that connects you to Nepal's sacred sites, with accountability at every step.</p></div>
      <div className="au-process-grid">{steps.map(({icon:Icon,title,text},i)=><article key={title}><span className="au-step-icon"><Icon size={19}/></span><small>STEP 0{i+1}</small><h3>{title}</h3><p>{text}</p></article>)}</div>
    </section>

    <section className="au-partners"><div className="au-wrap"><div className="au-centered"><span className="au-eyebrow">STATUTORY ENDORSEMENTS & ALLIANCES</span><h2>Certified by Nepal's Constitutional Heritage Bodies</h2></div><div className="au-partner-grid">{partners.map(([short,name,desc])=><article key={name}><b>{short}</b><div><strong>{name}</strong><span>{desc}</span></div></article>)}</div></div></section>

    <section className="au-cta"><div className="au-wrap"><span className="au-pill">♧ A COLLECTIVE SACRED PLEDGE</span><h2>Join Us in Protecting the <em>Himalayan<br/> Sanctuaries</em></h2><p>Whether you are preparing for your sacred yatra across the mountain passes or wishing to support the preservation of ancient Vedic and Buddhist shrines from afar, your participation upholds living spiritual traditions for generations to come.</p><div><Link to="/community" className="au-btn gold">♡ Support Sanctuary Preservation Trust</Link><Link to="/guides" className="au-btn outline">◎ Explore Certified Guides</Link></div><small>◉ 100% Tax-Exempt Seva in Nepal　 ◉ Audited by Certified Public Accountants　 ◉ Dedicated 24/7 Yatra Assistance</small></div></section>

    <section className="au-faq au-wrap"><aside><span className="au-eyebrow">CLARITY & REASSURANCE</span><h2>Frequently Asked Devotional Questions</h2><p>We understand that spiritual journeys carry deep personal intentions. Here is how our custodial framework preserves authenticity, dignity, and transparency.</p><article><strong>♧ Pilgrim Seva Helpdesk</strong><span>Have custom puja requirements or special accessibility needs for senior pilgrims? Contact our Kathmandu Seva team directly.</span><a href="mailto:help@mokshayatra.example">Connect with Seva Desk →</a></article></aside><div className="au-faq-list">{faqs.map(([q,a],i)=><article className={openFaq===i?"open":""} key={`${q}-${i}`}><button onClick={()=>setOpenFaq(openFaq===i?-1:i)} aria-expanded={openFaq===i}>{q}<ChevronDown size={16}/></button>{openFaq===i&&<p>{a}</p>}</article>)}</div></section>
  </main>;
}
