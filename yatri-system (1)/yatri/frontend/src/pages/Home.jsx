import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  Search,
  Compass,
  Map,
  Users,
  Clock,
  Ticket,
  Bell,
  ChevronRight,
  ArrowRight,
  Heart,
  Star,
  Landmark,
  Flower2,
  Mountain,
  Sparkles,
  Building2,
  SlidersHorizontal,
  Pause,
  Play,
} from "lucide-react";
import "./Home.css";

const HERO_SLIDES = [
  { src: "/images/hero.jpg", place: "Nepal" },
  { src: "/images/pashupatinath.jpg", place: "Pashupatinath, Kathmandu", boost: 1.45 },
  { src: "/images/boudhanath.jpg", place: "Boudhanath Stupa, Kathmandu" },
  { src: "/images/janaki.jpg", place: "Janaki Mandir, Janakpur" },
  { src: "/images/kathmandu.jpg", place: "Kathmandu Valley", boost: 1.25 },
  { src: "/images/tengboche.jpg", place: "Tengboche Monastery, Everest region", boost: 1.2 },
];
const HERO_SECONDS = 5;


const featured = [
  {
    id: "pashupatinath",
    image: "/images/pashupatinath.jpg",
    badges: ["UNESCO HERITAGE", "Shaivite Sanctum"],
    location: "Kathmandu Valley, Bagmati",
    name: "Pashupatinath Temple",
    text: "Sacred Hindu Temple dedicated to Lord Shiva along the holy Bagmati River with continuous daily rituals.",
    meta: "Daily Aarti",
  },
  {
    id: "boudhanath",
    image: "/images/boudhanath.jpg",
    badges: ["BUDDHIST STUPA", "Vajrayana Center"],
    location: "Kathmandu Valley, Bagmati",
    name: "Boudhanath Mahastupa",
    text: "A central landmark of Tibetan Buddhism located about 7 to 8 kilometers northeast of central Kathmandu.",
    meta: "Kora Circumambulation",
  },
  {
    id: "muktinath",
    image: "/images/muktinath.jpg",
    badges: ["MUKTI KSHETRA", "High Altitude 3,710m"],
    location: "Mustang District, Gandaki",
    name: "Muktinath Temple",
    text: "An ancient sacred shrine located at an altitude of about 3,800 meters near the Thorong La mountain pass.",
    meta: "108 Sacred Water",
  },
];

const categories = [
  { icon: Landmark, color: "#fde2e2", fg: "#c0392b", name: "Temples", text: "Sacred shrines & ancient mandirs across valleys", count: "142 Sites" },
  { icon: Flower2, color: "#ffe8cc", fg: "#d9822b", name: "Monasteries", text: "Buddhist gompas, stupas & meditation retreats", count: "86 Gompas" },
  { icon: Mountain, color: "#c9f2d9", fg: "#2f9e5b", name: "Sacred Peaks", text: "Holy alpine lakes, tarns & Himalayan high trails", count: "34 Circuits" },
  { icon: Sparkles, color: "#e8e8e8", fg: "#6b6b6b", name: "Heritage", text: "Festivals, jatra processions & sacred ritual arts", count: "28 Events" },
  { icon: Building2, color: "#fdd9d9", fg: "#c0392b", name: "Historic Sites", text: "Durbar squares, ancient caves & sacred pillars", count: "52 Heritage" },
];

const planItems = [
  { icon: Map, title: "Find routes", text: "Get directions and transport options" },
  { icon: Clock, title: "Check Timings", text: "Temple hours & best visiting hours" },
  { icon: Ticket, title: "See entry info", text: "Fees, permits & important rules" },
  { icon: Bell, title: "Stay Updated", text: "Festivals, weather & local alerts" },
];

const streams = [
  {
    image: "/images/aarti-live.jpg",
    title: "Pashupatinath Evening Sandhya Aarti",
    sub: "Bagmati River Ghat • Conducted by Vedic Pujaris",
    short: "Pashupatinath Evening Aarti",
  },
  {
    image: "/images/boudha-sunset.jpg",
    title: "Boudhanath Sunset Kora",
    sub: "Kathmandu • Evening circumambulation of the Mahastupa",
    short: "Boudhanath Sunset Kora",
  },
  {
    image: "/images/janaki.jpg",
    title: "Janaki Mandir Aarti",
    sub: "Janakpur Dham • Live from the main sanctum",
    short: "Janaki Mandir Aarti",
  },
];

const timetable = [
  { name: "Mangal Aarti (Muktinath)", time: "05:30 NPT" },
  { name: "Madhyahna Puja (Lumbini)", time: "12:00 NPT" },
  { name: "Sandhya Deepam (Janakpur)", time: "19:15 NPT" },
];

const prasad = [
  { image: "/images/prasad-shaligram.jpg", name: "Muktinath Sacred Shaligram & Charnamrit Kit", text: "Gandaki fossilized sacred stone with consecrated water phial.", price: "NPR 800" },
  { image: "/images/prasad-boudha.jpg", name: "Boudhanath Stupa Blessing Sachet", text: "Incense roll, blessed protective cord, & juniper sachet.", price: "NPR 900" },
  { image: "/images/prasad-pashupati.jpg", name: "Pashupatinath Maha Prasad Kit", text: "Dry fruits, sacred belpatra leaf, and silverconsecrated coin.", price: "NPR 800" },
  { image: "/images/prasad-khaja.jpg", name: "Janaki Mithila Khaja Prasad", text: "Traditional ceremonial sweet prepared by shrine trust.", price: "NPR 900" },
];

const destinations = [
  {
    id: "pashupatinath",
    image: "/images/pashupatinath.jpg",
    tagLeft: "5th Century CE",
    tagRight: "Kathmandu",
    caption: "Hindu Sanatana • Shaivite Supreme",
    captionRight: "Maha Aarti 18:30",
    name: "Pashupatinath Temple",
    rating: "4.9",
    reviews: "1,640",
    hours: "Open 04:00 - 21:00",
    access: "Wheelchair Partial",
    tags: ["Dharmashala Available", "Verified Site Manager"],
  },
  {
    id: "boudhanath",
    image: "/images/boudhanath.jpg",
    tagLeft: "UNESCO Heritage",
    tagRight: "Kathmandu Valley",
    caption: "Vajrayana Buddhism",
    captionRight: "Open 24 Hours",
    name: "Boudhanath Mahastupa",
    rating: "4.95",
    reviews: "2,120",
    tags: ["Kora Prayer Wheels", "Meditation Halls", "Butter Lamp Offerings", "Roof Top Monasteries"],
  },
  {
    id: "muktinath",
    image: "/images/muktinath.jpg",
    tagLeft: "3,710m Alpine",
    tagRight: "Mustang Region",
    caption: "Hindu-Buddhist",
    captionRight: "108 Holy Spouts",
    name: "Muktinath (Chumig Gyatsa)",
    rating: "4.88",
    reviews: "920",
    hours: "Open 06:00 - 18:00",
    access: "High Altitude Guidance",
    tags: ["Natural Gas Eternal Flame", "Jwala Mai Shrine"],
  },
  {
    id: "maya-devi",
    image: "/images/lumbini.jpg",
    tagLeft: "Birthplace of Buddha",
    tagRight: "Lumbini",
    caption: "UNESCO World Heritage Site",
    captionRight: "Pushkarni Sacred Pond",
    name: "Maya Devi Temple & Sacred Garden",
    rating: "4.92",
    reviews: "1,450",
    hours: "Open 05:00 - 19:00",
    access: "Ashoka Pillar 249 BCE",
    tags: ["Monastic Zone Nearby", "Full Wheelchair Access"],
  },
  {
    id: "janakpur",
    image: "/images/janaki.jpg",
    tagLeft: "Mithila Heritage",
    tagRight: "Janakpurdham",
    caption: "Ramayana Sacred Circuit",
    captionRight: "Open 05:00 - 21:00",
    name: "Janaki Mandir",
    rating: "4.85",
    reviews: "1,100",
    hours: "Open 05:30 - 21:30",
    access: "Vivah Mandap Pavilion",
    tags: ["Mithila Art Gallery", "Annakshetra Kitchen"],
  },
  {
    id: "tengboche",
    image: "/images/tengboche.jpg",
    tagLeft: "3,867m Khumbu",
    tagRight: "Everest Trail",
    caption: "Nyingma Buddhism",
    captionRight: "Mani Rimdu Fest",
    name: "Tengboche Gompa",
    rating: "4.91",
    reviews: "680",
    hours: "Open 07:00 - 17:00",
    access: "Sacred Mask Cham Dances",
    tags: ["Trekker Pilgrim Rest", "Lama Blessings"],
  },
];

function Img({ src, alt }) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={(e) => (e.currentTarget.style.visibility = "hidden")}
    />
  );
}


function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => setSlide((n) => (n + 1) % HERO_SLIDES.length), HERO_SECONDS * 1000);
    return () => clearTimeout(t);
  }, [slide, playing]);
  useEffect(() => { HERO_SLIDES.forEach((s) => { const img = new Image(); img.src = s.src; }); }, []);
  const [active, setActive] = useState(0);
  const [saved, setSaved] = useState([]);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/explore-sites?search=${encodeURIComponent(query.trim())}`);
  };

  const toggleSave = (id) =>
    setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const current = streams[active];
  const others = streams
    .map((s, i) => ({ ...s, i }))
    .filter((s) => s.i !== active)
    .slice(0, 2);

  return (
    <div className="hp">
      <section className="hp-hero">
        <div className="hp-hero-slides" aria-hidden="true">
          {HERO_SLIDES.map((s, i) => (
            <img key={s.src} src={s.src} alt="" className={i === slide ? "on" : ""} style={s.boost ? { filter: `brightness(${s.boost})` } : undefined} decoding="async" />
          ))}
        </div>
        <div className="hp-hero-inner">
          <p className="hp-hero-eyebrow">
            FAITH <i>.</i> CULTURE <i>.</i> HERITAGE
          </p>
          <h1>
            Discover Nepal&rsquo;s
            <br />
            <em>Sacred Journeys</em>
          </h1>
          <p className="hp-hero-text">
            Explore temples, monasteries, and spiritual sites across Nepal.
            Plan your visit, find useful information, and share your
            experiences all in one place.
          </p>

          <form className="hp-search" onSubmit={handleSearch}>
            <MapPin size={18} />
            <input
              type="text"
              placeholder="Search places, cities or temples"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit">
              <Search size={15} /> Search
            </button>
          </form>

          <div className="hp-hero-features">
            <div>
              <Compass size={34} strokeWidth={1.4} />
              <span>
                <b>Explore</b>
                Sacred destinations
              </span>
            </div>
            <div>
              <Map size={34} strokeWidth={1.4} />
              <span>
                <b>Plan</b>
                Your journey easily
              </span>
            </div>
            <div>
              <Users size={34} strokeWidth={1.4} />
              <span>
                <b>Connect</b>
                With guides &amp; locals
              </span>
            </div>
          </div>
        </div>
              <div className="hp-hero-dots" role="group" aria-label="Hero photos">
          <span className="hp-hero-caption" aria-live="off">{HERO_SLIDES[slide].place}</span>
          <button type="button" className="hp-hero-toggle" aria-label={playing ? "Pause slideshow" : "Play slideshow"} onClick={() => setPlaying((p) => !p)}>{playing ? <Pause size={11} /> : <Play size={11} />}</button>
          {HERO_SLIDES.map((s, i) => (
            <button key={s.src} type="button" className={i === slide ? "on" : ""} aria-label={`Show photo ${i + 1}: ${s.place}`} aria-current={i === slide} onClick={() => setSlide(i)} />
          ))}
        </div>
      </section>

      <div className="hp-wrap">
        <section className="hp-section">
          <div className="hp-head">
            <div>
              <span className="hp-eyebrow">TIER-I SANCTUMS</span>
              <h2>Featured Religious Sites</h2>
              <p className="hp-sub">
                The most revered Himalayan places of divine congregation and
                awakening.
              </p>
            </div>
            <Link to="/explore-sites" className="hp-viewall">
              View all Sites <ChevronRight size={14} />
            </Link>
          </div>

          <div className="hp-grid-3">
            {featured.map((s) => (
              <article className="hp-card" key={s.id}>
                <div className="hp-card-img">
                  <Img src={s.image} alt={s.name} />
                  <div className="hp-badges">
                    <span className="hp-badge-red">{s.badges[0]}</span>
                    <span className="hp-badge-dark">{s.badges[1]}</span>
                  </div>
                </div>
                <div className="hp-card-body">
                  <div className="hp-loc">
                    <MapPin size={12} /> {s.location}
                  </div>
                  <h3>{s.name}</h3>
                  <p>{s.text}</p>
                </div>
                <div className="hp-card-foot">
                  <span>{s.meta}</span>
                  <Link to={`/site/${s.id}`} className="hp-btn-sm">
                    Explore Site
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="hp-categories">
          <div className="hp-head">
            <div>
              <span className="hp-eyebrow">SPIRITUAL ARCHETYPES</span>
              <h2>Explore by Category</h2>
            </div>
            <Link to="/explore-sites" className="hp-viewall">
              View all categories <ChevronRight size={14} />
            </Link>
          </div>

          <div className="hp-grid-5">
            {categories.map((c) => {
              const Icon = c.icon;
              return (
                <Link to="/explore-sites" className="hp-cat" key={c.name}>
                  <div className="hp-cat-icon" style={{ background: c.color, color: c.fg }}>
                    <Icon size={24} />
                  </div>
                  <h4>{c.name}</h4>
                  <p>{c.text}</p>
                  <span>
                    {c.count} <ArrowRight size={11} />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="hp-section">
          <div className="hp-head">
            <div>
              <h2>Plan Your Journey</h2>
              <p className="hp-sub orange">
                Get all the information you need for a smooth and meaningful trip.
              </p>
            </div>
            <Link to="/plan-visits" className="hp-viewall">
              View <ChevronRight size={14} />
            </Link>
          </div>

          <div className="hp-plan">
            <div className="hp-plan-items">
              {planItems.map((p) => {
                const Icon = p.icon;
                return (
                  <div className="hp-plan-item" key={p.title}>
                    <Icon size={30} strokeWidth={1.4} />
                    <b>{p.title}</b>
                    <span>{p.text}</span>
                  </div>
                );
              })}
            </div>
            <div className="hp-plan-box">
              <h3>
                Travel Mindfully
                <br />
                Respect The Places
              </h3>
            </div>
          </div>
        </section>

        <section className="hp-section">
          <div className="hp-head">
            <div>
              <span className="hp-eyebrow blue">INTERACTIVE FEED SPEC</span>
              <h2>Live Digital Darshan &amp; Virtual Aarti</h2>
              <p className="hp-sub orange">
                Concurrently streaming from sacred sanctums for global devotees.
              </p>
            </div>
            <span className="hp-online">3,200 Devotees online</span>
          </div>

          <div className="hp-live">
            <div className="hp-live-main">
              <div className="hp-live-img">
                <Img src={current.image} alt={current.title} />
              </div>
              <div className="hp-live-cap">
                <div>
                  <b>{current.title}</b>
                  <small>{current.sub}</small>
                </div>
                <Link to="/live" className="hp-btn-sm">Watch the full live</Link>
              </div>
            </div>

            <div className="hp-live-side">
              {others.map((s) => (
                <div className="hp-mini" key={s.i}>
                  <div className="hp-mini-img">
                    <Img src={s.image} alt={s.short} />
                  </div>
                  <div className="hp-mini-row">
                    <span>{s.short}</span>
                    <button onClick={() => setActive(s.i)}>Switch</button>
                  </div>
                </div>
              ))}

              <div className="hp-timetable">
                <h5>TODAY&rsquo;S AARTI TIMETABLE</h5>
                {timetable.map((t) => (
                  <div key={t.name}>
                    <span>{t.name}</span>
                    <span>{t.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="hp-section">
          <div className="hp-head">
            <div>
              <span className="hp-eyebrow mono">[ SANCTIFIED DISPATCH ]</span>
              <h2>Authentic Prasad Seva</h2>
              <p className="hp-sub orange">
                Directly consecrated at Nepal&rsquo;s holiest shrines and
                delivered securely worldwide.
              </p>
            </div>
            <Link to="/prasad" className="hp-viewall">
              View all offerings <ChevronRight size={14} />
            </Link>
          </div>

          <div className="hp-grid-4">
            {prasad.map((p) => (
              <article className="hp-prasad" key={p.name}>
                <div className="hp-prasad-img">
                  <Img src={p.image} alt={p.name} />
                </div>
                <h4>{p.name}</h4>
                <p>{p.text}</p>
                <div className="hp-prasad-row">
                  <b>{p.price}</b>
                  <small>Dispatch in 24h</small>
                </div>
                <button className="hp-btn-full">Request Offering</button>
              </article>
            ))}
          </div>
        </section>

        <section className="hp-cta">
          <div className="hp-cta-text">
            <span className="hp-eyebrow light mono">CUSTOM PILGRIMAGE ARCHITECTURE</span>
            <h2>
              Design Your Personalized Sacred Pilgrimage
              <br />
              Circuit
            </h2>
            <p>
              Specify your mutable capabilities, auspicious calendar dates,
              dietary requirements, and high-altitude comfort. Our algorithmic
              synthesis balances traditional yatra circumambulations with
              verified local sherpa guides and licensed pujari escorts.
            </p>
            <div className="hp-cta-btns">
              <Link to="/plan-visits" className="hp-cta-primary">
                Launch Yatra Planner <ArrowRight size={15} />
              </Link>
              <button className="hp-cta-ghost">Download Offline Pilgrim Map</button>
            </div>
          </div>
          <div className="hp-cta-om">ॐ</div>
        </section>

        <section className="hp-section">
          <div className="hp-head">
            <div>
              <span className="hp-eyebrow dash">CURATED SANCTUARY CATALOG</span>
              <h2>Sacred Destinations of Awakening</h2>
            </div>
            <div className="hp-sort">
              Sorted by: Auspicious Status <SlidersHorizontal size={14} />
            </div>
          </div>

          <div className="hp-grid-3">
            {destinations.map((d) => (
              <article className="hp-dest" key={d.id}>
                <div className="hp-dest-img">
                  <Img src={d.image} alt={d.name} />
                  <div className="hp-dest-tags">
                    <span>{d.tagLeft}</span>
                    <span>{d.tagRight}</span>
                  </div>
                  <button
                    className={saved.includes(d.id) ? "hp-heart on" : "hp-heart"}
                    onClick={() => toggleSave(d.id)}
                    aria-label="Save"
                  >
                    <Heart size={14} />
                  </button>
                  <div className="hp-dest-cap">
                    <span>{d.caption}</span>
                    <span>{d.captionRight}</span>
                  </div>
                </div>

                <div className="hp-dest-body">
                  <div className="hp-dest-title">
                    <h3>{d.name}</h3>
                    <span className="hp-rating">
                      <Star size={12} fill="#e4a11b" stroke="#e4a11b" /> {d.rating}{" "}
                      <small>({d.reviews})</small>
                    </span>
                  </div>

                  {d.hours && (
                    <div className="hp-chips">
                      <span className="chip-red">{d.hours}</span>
                      <span className="chip-line">{d.access}</span>
                    </div>
                  )}
                  <div className="hp-chips">
                    {d.tags.map((t) => (
                      <span className="chip-soft" key={t}>
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="hp-dest-actions">
                    <Link to={`/site/${d.id}`} className="hp-btn-wide">
                      View Details
                    </Link>
                    <button className="hp-btn-icon" aria-label="Open map">
                      <Map size={13} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="hp-more">
            <Link to="/explore-sites">
              Explore All 248 Sacred Sites Across 7 Provinces <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Home;