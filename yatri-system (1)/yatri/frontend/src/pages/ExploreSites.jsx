import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, MapPin, Search, Grid3X3, Map, Shirt, RotateCw, CameraOff, Shield, ChevronLeft, ChevronRight } from "lucide-react";
import "./ExploreSites.css";

const circuits = [
  { id: "char-dham", number: "01", tag: "SHIVAITE SUPREME", title: "Char Dham Nepal", places: "Pashupatinath, Muktinath, Janakpur Dham & Barahachhetra", note: "4 Divine Shrine Hubs", image: "/images/pashupatinath.jpg" },
  { id: "lumbini", number: "02", tag: "SHAKYAMUNI LINEAGE", title: "Lumbini Buddhist Circuit", places: "Maya Devi Sacred Garden, Kapilvastu Palace ruins and monasteries", note: "UNESCO Sacred Garden", image: "/images/lumbini.jpg" },
  { id: "muktinath", number: "03", tag: "HIGH ALPINE", title: "Muktinath Saligram Route", places: "Gandaki fossilized saligram riverbeds, Kagbeni ancestral rites", note: "3,710m Elevation", image: "/images/muktinath.jpg" },
  { id: "janakpur", number: "04", tag: "RAMAYANA DHAM", title: "Mithila Janakpur Parikrama", places: "Janaki Mandir marble complex, Vivah Mandap and sacred ponds", note: "Mithila Cultural Trail", image: "/images/janaki.jpg" },
];

const sites = [
  { id: "pashupatinath", name: "Pashupatinath Temple", location: "Kathmandu Valley, Bagmati", category: "Temples & Mandirs", image: "/images/pashupatinath.jpg", tags: ["Open 04:00–21:00", "Wheelchair Partial", "Dharmashala Available", "Verified Site Manager"], description: "One of the oldest, largest, and most sacred Hindu temples, dedicated to Lord Shiva in his manifestation as Pashupati." },
  { id: "boudhanath", name: "Boudhanath Mahastupa", location: "Kathmandu Valley, Bagmati", category: "Buddhist Stupas & Gompas", image: "/images/boudhanath.jpg", tags: ["Kora Prayer Wheels", "Meditation Halls", "Butter Lamp Offerings", "Roof Top Monasteries"], description: "The largest spherical stupa in Nepal and stands as one of the most magnificent landmarks of Tibetan and Himalayan Buddhism." },
  { id: "janakpur", name: "Janaki Mandir", location: "Dhanusha District, Madhesh", category: "Temples & Mandirs", image: "/images/janaki.jpg", tags: ["Open 05:30–21:30", "Vivah Mandap Pavilion", "Mithila Art Gallery", "Annakhetra Kitchen"], description: "A famous Hindu temple located in Janakpurdham, Nepal, dedicated to the Goddess Sita." },
  { id: "tengboche", name: "Tengboche Gompa", location: "Solukhumbu District, Koshi Province", category: "Buddhist Stupas & Gompas", image: "/images/tengboche.jpg", tags: ["Open 07:00–17:00", "Sacred Mask Cham Dances", "Monastery in Tibet", "Prayer Rituals"], description: "Built in 1916 by Lama Gulu with strong links to its mother monastery known as the Rongbuk Monastery in Tibet." },
  { id: "dakshinkali", name: "Dakshinkali Temple", location: "Pharping, Kathmandu, Bagmati", category: "Temples & Mandirs", image: "/images/Dakshinkali.jpg", tags: ["Open 05:00–18:00", "Tuesday & Saturday", "Puja Access"], description: "A famous shrine to Goddess Kali, set in a forest valley south of Kathmandu. It gets very busy on Tuesdays and Saturdays with morning pujas." },
  { id: "namobuddha", name: "Namobuddha Monastery", location: "Namobuddha, Kavrepalanchok", category: "Buddhist Stupas & Gompas", image: "/images/Namobudhha.jpg", tags: ["Open 06:00–17:00", "Monastery Stay", "Sunrise Views"], description: "A Tamang Buddhist site linked to the story of Buddha and the hungry tigress, set at the top of the hill in Namo Buddha Municipality." },
  { id: "muktinath", name: "Muktinath Temple", location: "Mustang District, Gandaki Province", category: "Sacred Peaks & High Kunds", image: "/images/muktinath.jpg", tags: ["Open 06:00–18:00", "High Altitude Guidance", "Natural Gas Eternal Flame", "108 Water Spouts"], description: "A high-altitude pilgrimage site sacred to Hindus and Buddhists. 108 water spouts and a natural eternal flame shrine." },
  { id: "maya-devi", name: "Maya Devi Temple", location: "Rupandehi District, Lumbini Province", category: "Buddhist Stupas & Gompas", image: "/images/lumbini.jpg", tags: ["Open 05:00–20:00", "Ashoka Pillar 249 BCE", "Monastic Zone Nearby", "Full Wheelchair Access"], description: "Birthplace of Gautama Buddha and an ancient Buddhist shrine located in the Lumbini Sacred Garden in southern Nepal." },
  { id: "manakamana", name: "Manakamana Temple", location: "Gorkha District, Gandaki Province", category: "Temples & Mandirs", image: "/images/manakamana.jpg", tags: ["Open 05:00–17:00", "Cable Car Access", "Family Friendly"], description: "Hindu temple dedicated to goddess Bhagwati, an incarnation of Lakshmi. It is located in the village of Manakamana in Gorkha District." },
];

const categories = [
  { label: "All Sites", count: 248 },
  { label: "Temples & Mandirs", count: 142 },
  { label: "Buddhist Stupas & Gompas", count: 66 },
  { label: "Sacred Peaks & High Kunds", count: 14 },
  { label: "Heritage Durbar Shrines", count: 28 },
];

const conduct = [
  { icon: Shirt, title: "Purity & Modest Attire", text: "Shoulders and legs must remain covered at all times. Pure unstitched cotton or modest white/ochre clothing preferred. Remove all leather belts, shoes, and wallets before entering Pashupatinath inner courtyard." },
  { icon: RotateCw, title: "Clockwise Parikrama", text: "Always circumambulate stupas, mandirs, and sacred main stone walls in a clockwise direction (\"pradakshina\"), keeping the holy center on your right side as a gesture of Vedic and Buddhist veneration." },
  { icon: CameraOff, title: "Garbhagriha Privacy", text: "Photography is strictly forbidden inside all inner sanctums (garbhagriha). Maintain profound silence during Aarti offerings, and take care never to step over ritual offerings or yajna pits." },
  { icon: Shield, title: "Zero-Waste Holy Waters", text: "Dispose of ritual flowers (\"nirmalya\") only at designated compost stations. Never introduce plastic wraps, polythene, or synthetic containers into the Bagmati, Gandaki, or high Himalayan glacial tams." },
];

function ExploreSites() {
  const [category, setCategory] = useState("All Sites");
  const [search, setSearch] = useState("");
  const [province, setProvince] = useState("All Provinces");
  const [view, setView] = useState("catalog");
  const [saved, setSaved] = useState([]);
  const [page, setPage] = useState(1);

  const filteredSites = useMemo(() => sites.filter((site) => {
    const matchesCategory = category === "All Sites" || site.category === category;
    const matchesSearch = `${site.name} ${site.location} ${site.description}`.toLowerCase().includes(search.toLowerCase());
    const matchesProvince = province === "All Provinces" || site.location.toLowerCase().includes(province.toLowerCase());
    return matchesCategory && matchesSearch && matchesProvince;
  }), [category, search, province]);

  const toggleSaved = (id) => setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  return (
    <main className="es-page">
      <section className="es-hero">
        <span className="es-hero-om" aria-hidden="true">ॐ</span>
        <div className="es-hero-inner">
          <div className="es-kicker"><i /> SACRED PILGRIMAGE ARCHITECTURE • NEPAL SANCTUARY REGISTRY <i /></div>
          <h1>Explore Nepal’s Sacred Sites &amp; Holy Sanctuaries</h1>
          <p>Browse verified temples, stupas, monasteries, and holy sites across all 7 provinces of Nepal. Filter by<br className="es-desktop-break" /> province, tradition, and facilities to find the right place for your pilgrimage.</p>
          <form className="es-search" onSubmit={(event) => { event.preventDefault(); document.getElementById("es-sites")?.scrollIntoView({ behavior: "smooth" }); }}>
            <label><span>DESTINATION</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Temple, city or circuit" /></label>
            <label><span>DATES</span><input aria-label="Dates" placeholder="Add dates" onFocus={(event) => event.target.type = "date"} /></label>
            <label><span>TRAVELERS</span><input aria-label="Travelers" placeholder="2 adults" /></label>
            <label><span>PROVINCE</span><select value={province} onChange={(event) => setProvince(event.target.value)}><option>All Provinces</option><option>Bagmati</option><option>Gandaki</option><option>Koshi</option><option>Madhesh</option><option>Lumbini</option></select></label>
            <button type="submit">Start planning <ArrowRight size={14} /></button>
          </form>
        </div>
      </section>

      <section className="es-steps-strip" aria-label="Planning steps">
        <div className="es-steps">
          {[
            ["1", "Choose sites", "Pick temples, stupas and trails."],
            ["2", "Check timings & rules", "Hours, fees, permits, dress code."],
            ["3", "Book services", "Darshan, guides, prasad, transport."],
            ["4", "Get Ready", "Offline map and live alerts."],
          ].map(([number, title, text]) => <div className="es-step" key={number}><b>{number}</b><span><strong>{title}</strong><small>{text}</small></span></div>)}
        </div>
      </section>

      <section className="es-circuits">
        <div className="es-container">
          <div className="es-section-head">
            <div><span className="es-overline">CONSECRATED ROUTES</span><h2>Major Pilgrimage Circuits of the Realm</h2></div>
            <div className="es-view-switch"><button className={view === "catalog" ? "active" : ""} onClick={() => setView("catalog")}><Grid3X3 size={12} /> Catalog View</button><button className={view === "map" ? "active" : ""} onClick={() => setView("map")}><Map size={12} /> Yatra Map View</button></div>
          </div>
          <div className="es-circuit-grid">
            {circuits.map((circuit) => <Link to={`/circuit/${circuit.id}`} className="es-circuit-card" key={circuit.id}>
              <div className="es-circuit-topline"><span>{circuit.number}</span><em>{circuit.tag}</em></div>
              <h3>{circuit.title}</h3><p>{circuit.places}</p><small>{circuit.note}</small><ArrowRight className="es-circuit-arrow" size={15} />
            </Link>)}
          </div>
          {view === "map" && <div className="es-map-note"><MapPin size={15} /> Select a pilgrimage circuit above to explore its sacred destinations and route details.</div>}
          <div className="es-category-row">
            {categories.map((item) => <button key={item.label} onClick={() => { setCategory(item.label); setPage(1); }} className={category === item.label ? "active" : ""}>{item.label} <span>({item.count})</span></button>)}
          </div>
          <div className="es-results-line"><span>Showing <b>{filteredSites.length ? 1 : 0}–{filteredSites.length}</b> of <b>{filteredSites.length}</b> matching sacred shrines · Authenticated by Guthi Sansthan</span><span className="es-status"><i /> DARSHAN GATES OPERATIONAL</span></div>
        </div>
      </section>

      <section className="es-sites-section" id="es-sites">
        <div className="es-container">
          <div className="es-card-grid">
            {filteredSites.map((site) => <article className="es-site-card" key={site.id}>
              <div className="es-site-image"><img src={site.image} alt={site.name} /><div className="es-image-labels"><span>{site.category === "Buddhist Stupas & Gompas" ? "UNESCO Heritage" : "Sacred Heritage"}</span><span>{site.location.split(",")[0]}</span></div><button className={`es-save ${saved.includes(site.id) ? "saved" : ""}`} onClick={() => toggleSaved(site.id)} aria-label={saved.includes(site.id) ? "Remove from saved sites" : "Save site"}><Heart size={16} fill={saved.includes(site.id) ? "currentColor" : "none"} /></button><small className="es-image-caption">{site.location.split(",")[0]} · Nepal</small></div>
              <div className="es-site-content"><h3>{site.name}</h3><div className="es-location"><MapPin size={11} /> {site.location}</div><p>{site.description}</p><div className="es-tags">{site.tags.map((tag) => <span key={tag}>{tag}</span>)}</div><Link to={`/site/${site.id}`} className="es-detail-btn">View Details</Link></div>
            </article>)}
          </div>
          {filteredSites.length === 0 && <div className="es-empty"><Search size={22} /><strong>No sacred sites found</strong><span>Try another destination or choose a different category.</span><button onClick={() => { setSearch(""); setProvince("All Provinces"); setCategory("All Sites"); }}>Clear filters</button></div>}
          <div className="es-pagination"><span>Displaying 1–{filteredSites.length} of {filteredSites.length} matching pilgrimage destinations</span><div><button aria-label="Previous page" onClick={() => setPage(Math.max(1, page - 1))}><ChevronLeft size={14} /></button><button className="current">{page}</button><button onClick={() => setPage(page + 1)}>2</button><button onClick={() => setPage(page + 1)}>3</button><span>…</span><button onClick={() => setPage(28)}>28</button><button aria-label="Next page" onClick={() => setPage(page + 1)}><ChevronRight size={14} /></button></div><button className="es-load-more" onClick={() => document.getElementById("es-sites")?.scrollIntoView({ behavior: "smooth" })}>↻ Load More Sacred Destinations</button></div>
        </div>
      </section>

      <section className="es-conduct">
        <div className="es-container">
          <div className="es-conduct-heading"><div><span className="es-overline light">SACRED CODE OF CONDUCT</span><h2>Travel Mindfully, Respect The Places</h2></div><p><Shield size={13} /> Strict Dharma Observance Mandatory across Sanctums</p></div>
          <div className="es-conduct-grid">{conduct.map(({ icon: Icon, title, text }) => <article className="es-conduct-card" key={title}><span className="es-conduct-icon"><Icon size={19} /></span><h3>{title}</h3><p>{text}</p></article>)}</div>
        </div>
      </section>
    </main>
  );
}

export default ExploreSites;
