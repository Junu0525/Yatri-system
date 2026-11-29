import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  ShieldCheck,
  CheckCircle2,
  Shirt,
  RotateCw,
  CameraOff,
  Droplets,
} from "lucide-react";
import "./PlanVisits.css";


const steps = [
  { title: "Choose sites", text: "Pick temples, stupas and sacred trails." },
  { title: "Check timings & rules", text: "Hours, fees, permits, dress code." },
  { title: "Book services", text: "Darshan, guides, prasad, transport." },
  { title: "Get Ready", text: "Offline map and live alerts." },
];

const tabs = [
  { key: "all", label: "All Circuits" },
  { key: "hindu", label: "Hindu Trails" },
  { key: "valley", label: "Kathmandu Valley" },
  { key: "buddhist", label: "Buddhist Trails" },
];

const circuits = [
  {
    id: "muktinath",
    category: "hindu",
    image: "/images/muktinath.jpg",
    meta: "CIRCUIT 01 • KATHMANDU-POKHARA-MUSTANG",
    nights: "6 Days / 5 Nights",
    name: "Muktinath Tour Package",
    price: "NPR 48,000 / $980 USD",
    difficulty: "Easy-Moderate",
    altitude: "3,810m/12,500ft.",
    duration: "6 Days",
    group: "1-16 People",
    text: "The Muktinath Tour Package is a 6-day religious, cultural, and sightseeing tour in Nepal. It offers visitors an opportunity to explore the sacred Muktinath Temple, experience Hindu and Buddhist traditions, and enjoy the beautiful Himalayan landscapes.",
    days: [
      { d: "Day 1-2:", t: "Pashupatinath Evening Visit & Flight to Pokhara Sightseeing", p: "Pokhara (827m)" },
      { d: "Day 3-4:", t: "Flight to Jomsom, Muktinath Temple Darshan & Return to Pokhara", p: "Mustang (3,800m)" },
      { d: "Day 5-7:", t: "Kathmandu Sightseeing & Final Departure", p: "Kathmandu (1,360m)" },
    ],
  },
  {
    id: "lumbini",
    category: "buddhist",
    image: "/images/lumbini.jpg",
    meta: "CIRCUIT 02 • KATHMANDU-LUMBINI",
    nights: "5 Days / 4 Nights",
    name: "Lumbini Tour Package",
    price: "NPR 48,000 / $980 USD",
    difficulty: "Easy",
    altitude: "74m/243ft",
    duration: "5 Days",
    group: "1-16 People",
    text: "The Lumbini tour package is a profound experience for travelers who desire to take a journey to touch the roots of Buddhism, thereby making it a pilgrimage site to visit. Situated in the Rupandehi district of Nepal, Lumbini boasts the holy privilege of being the birthplace of Lord Gautama Buddha.",
    days: [
      { d: "Day 1:", t: "Kathmandu Arrival & Heritage Sightseeing", p: "Kathmandu (1,360m)" },
      { d: "Day 2-4:", t: "Fly to Lumbini, Maya Devi Temple, Ashoka Pillar & Monastic Zone", p: "Lumbini (150m)" },
      { d: "Day 5:", t: "Final Departure via Tribhuvan Airport", p: "Kathmandu (1,360m)" },
    ],
  },
  {
    id: "janakpur",
    category: "hindu",
    image: "/images/janaki.jpg",
    meta: "CIRCUIT 03 • KATHMANDU-JANAKPUR",
    nights: "3 Days / 2 Nights",
    name: "Janakpur Tour Package",
    price: "NPR 48,000 / $980 USD",
    difficulty: "Easy",
    altitude: "74m/243ft.",
    duration: "3 Days",
    group: "1-12 People",
    text: "Janakpur, the ancient capital of Mithila, is where devotees come to honor Goddess Sita and Lord Ram. This 3-day tour takes you from the white-marble Janaki Mandir and its evening aarti to the Vivah Mandap, where the divine wedding is believed to have taken place. It also includes the holy ponds and Mithila art.",
    days: [
      { d: "Day 1:", t: "Kathmandu Arrival, Fly to Janakpur, Janaki Mandir Darshan", p: "Kathmandu (1,360m)" },
      { d: "Day 2:", t: "Vivah Mandap, Dhanush Sagar, Ganga Sagar, Museum and Evening aarti", p: "Janakpur (74m)" },
      { d: "Day 3:", t: "Morning Ram Mandir Visit & Flight to Kathmandu", p: "Kathmandu (1,360m)" },
    ],
  },
  {
    id: "kathmandu-valley",
    category: "valley",
    image: "/images/boudhanath.jpg",
    meta: "CIRCUIT 04 • KATHMANDU VALLEY",
    nights: "3 Days / 2 Nights",
    name: "Kathmandu Tour Package",
    price: "NPR 34,000 / $200 USD",
    difficulty: "Easy",
    altitude: "1,550m/5,085ft",
    duration: "3 Days",
    group: "1-12 People",
    text: "Kathmandu Valley is where Hindu and Buddhist traditions share the same streets. Begin with the evening aarti at Pashupatinath, then visit the great stupas of Boudhanath and Swayambhunath and the reclining Vishnu at Budhanilkantha. End among the old Newar temples of Patan, Bhaktapur, and Changu Narayan.",
    days: [
      { d: "Day 1:", t: "Kathmandu Arrival, Pashupatinath Darshan & Evening Aarti", p: "Kathmandu (1,360m)" },
      { d: "Day 2:", t: "Boudhanath, Swayambhunath & Budhanilkantha", p: "Kathmandu (1,360m)" },
      { d: "Day 3:", t: "Patan, Bhaktapur & Changu Narayan, then Departure", p: "Bhaktapur (1,400m)" },
    ],
  },
  {
    id: "manakamana-pokhara",
    category: "hindu",
    image: "/images/manakamana.jpg",
    meta: "CIRCUIT 05 • MANAKAMANA - POKHARA",
    nights: "3 Days / 2 Nights",
    name: "Manakamana-Pokhara Tour Package",
    price: "NPR 34,000 / $200 USD",
    difficulty: "Easy",
    altitude: "1,600m / 5,249ft",
    duration: "3 Days",
    group: "1-12 People",
    text: "Begin with a cable car ride up to Manakamana, the temple where devotees come to make wishes to the goddess. Continue to Pokhara for the lakeside temples, the sacred Gupteshwor Mahadev Cave, and a Himalayan sunrise from Sarangkot. It's an easy trip that mixes devotion with mountain scenery.",
    days: [
      { d: "Day 1:", t: "Drive to Manakamana, Cable Car & Temple Darshan, Pokhara", p: "Manakamana (1,302m)" },
      { d: "Day 2:", t: "Sarangkot Sunrise, Bindhyabasini & Barahi Temple, Phewa Lake", p: "Pokhara (827m)" },
      { d: "Day 3:", t: "Gupteshwor Mahadev Cave, Peace Pagoda & Departure", p: "Kathmandu (1,360m)" },
    ],
  },
];

const paths = [
  { key: "hindu", name: "Hindu Pilgrimage", text: "Pashupatinath • Muktinath • Char Dham", dest: "Muktinath • Pashupatinath" },
  { key: "buddhist", name: "Vajrayana Buddhist", text: "Boudhanath • Swayambhunath • Caves", dest: "Boudhanath • Swayambhunath" },
  { key: "interfaith", name: "Interfaith Contemplation", text: "Lumbini Garden • World Peace Stupa", dest: "Lumbini Garden • World Peace Stupa" },
  { key: "himalayan", name: "Himalayan Adventure Kund", text: "Gosainkunda • Damodar Kund Parikrama", dest: "Gosainkunda • Damodar Kund" },
];

const comforts = [
  { key: "senior", name: "Senior Citizen Companion Support", text: "Doli (palanquin), tea support, or stair assistance", short: "Senior Companion" },
  { key: "veg", name: "Strict Saatvik / Pure Veg Kitchen", text: "No onion, garlic, or root vegetable cooking", short: "Saatvik" },
  { key: "wheelchair", name: "Wheelchair Accessible Routes", text: "Ramp prioritized sanctums & low-step paths", short: "Wheelchair Routes" },
  { key: "pujari", name: "Dedicated Hereditary Pujari / Lama", text: "Direct sanctuary escort and sankalpa guidance", short: "Pujari" },
];

const times = [
  { key: "purnima", name: "Purnima (Full Moon)", short: "Purnima (Full Moon)" },
  { key: "ekadashi", name: "Ekadashi Fasting Day", short: "Ekadashi" },
  { key: "amavasya", name: "Amavasya Ancestral Ritual", short: "Amavasya" },
];

const conduct = [
  { icon: Shirt, title: "Purity & Modest Attire", text: "Shoulders and legs must remain covered at all times. Pure unstitched cotton or modest white/ochre clothing preferred. Remove all leather belts, shoes, and wallets before entering Pashupatinath inner courtyard." },
  { icon: RotateCw, title: "Clockwise Parikrama", text: "Always circumambulate stupas, mandirs, and sacred mani walls in a clockwise direction (pradakshina), keeping the holy center on your right side as a gesture of Vedic and Buddhist veneration." },
  { icon: CameraOff, title: "Garbhagriha Privacy", text: "Photography is strictly forbidden inside sanctums (garbhagriha). Maintain profound silence during aarti offerings, and take care never to step over ritual offerings or yajna pits." },
  { icon: Droplets, title: "Zero-Waste Holy Waters", text: "Dispose of ritual flowers (nirmalya) only at designated compost stations. Never introduce plastic wraps, polythene, or synthetic containers into the Bagmati, Gandaki, or high Himalayan glacial tarns." },
];

const faqs = [
  { q: "Do I need a visa for Nepal?", a: "Most nationalities can get a tourist visa on arrival at Tribhuvan International Airport or at land border points, and citizens of India do not need a visa. Rules change, so confirm with the Department of Immigration before you travel." },
  { q: "When is the best time for a pilgrimage?", a: "Autumn (October to November) and spring (March to May) have the clearest skies and mild weather. Festival dates such as Purnima, Shivaratri and Teej also draw big crowds, so book early for those." },
  { q: "Is the trip safe for elderly family members?", a: "Yes, with planning. Lower-altitude routes like Kathmandu Valley, Janakpur and Lumbini are the easiest. For high places like Muktinath, check with a doctor first and add rest days. You can also request companion support and wheelchair-friendly routes in the planner above." },
  { q: "Which permits do I need, and who arranges them?", a: "Sites inside protected areas, such as parts of the Annapurna region, need entry permits. Your tour operator or certified guide normally arranges these, and the planner shows your permit status before you travel." },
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


function PlanVisits() {
  const [tab, setTab] = useState("all");
  const [path, setPath] = useState("hindu");
  const [comfort, setComfort] = useState(["senior", "veg", "pujari"]);
  const [time, setTime] = useState(["purnima"]);
  const [openFaq, setOpenFaq] = useState(null);

  const [form, setForm] = useState({ destination: "", dates: "", travelers: "2 adults", interest: "Pilgrimage" });
  const setField = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const toggle = (list, setList, key) =>
    setList(list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);

  const visible = tab === "all" ? circuits : circuits.filter((c) => c.category === tab);

  const selectedPath = paths.find((p) => p.key === path);
  const provisions = comforts.filter((c) => comfort.includes(c.key)).map((c) => c.short);
  const tithi = times.filter((t) => time.includes(t.key)).map((t) => t.short);

  const startPlanning = (e) => {
    e.preventDefault();
    document.getElementById("pv-planner")?.scrollIntoView({ behavior: "smooth" });
  };

  const downloadPlan = () => {
    const lines = [
      "MOKSHA YATRA — TRIP PLAN",
      "",
      `Path: ${selectedPath.name}`,
      `Destinations: ${selectedPath.dest}`,
      `Tithi alignment: ${tithi.join(", ") || "Flexible dates"}`,
      `Provisions: ${provisions.join(", ") || "None selected"}`,
      "Permit status: Pre-verified & Ready",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-yatra-plan.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="pv">
      <section className="pv-hero">
        <div className="pv-om">ॐ</div>
        <div className="pv-hero-inner">
          <p className="pv-hero-eyebrow">
            <i></i> SACRED PILGRIMAGE ARCHITECTURE &bull; NEPAL SANCTUARY REGISTRY <i></i>
          </p>
          <h1>
            Plan your Sacred Pilgrimage
            <br />
            Across Nepal
          </h1>
          <p className="pv-hero-text">
            Journey through Nepal&rsquo;s timeless spiritual landscapes, discover
            places of devotion and cultural significance, and make every
            pilgrimage more accessible, organized, and meaningful.
          </p>

          <form className="pv-search" onSubmit={startPlanning}>
            <label>
              <span>DESTINATION</span>
              <input type="text" placeholder="Temple, city or circuit" value={form.destination} onChange={setField("destination")} />
            </label>
            <label>
              <span>DATES</span>
              <input
                type="text"
                placeholder="Add dates"
                value={form.dates}
                onFocus={(e) => (e.target.type = "date")}
                onBlur={(e) => { if (!e.target.value) e.target.type = "text"; }}
                onChange={setField("dates")}
              />
            </label>
            <label>
              <span>TRAVELERS</span>
              <select value={form.travelers} onChange={setField("travelers")}>
                <option>1 adult</option>
                <option>2 adults</option>
                <option>3 adults</option>
                <option>4 adults</option>
                <option>5+ adults</option>
              </select>
            </label>
            <label>
              <span>INTEREST</span>
              <select value={form.interest} onChange={setField("interest")}>
                <option>Pilgrimage</option>
                <option>Heritage</option>
                <option>Meditation</option>
                <option>Trekking</option>
              </select>
            </label>
            <button type="submit">Start planning</button>
          </form>
        </div>
      </section>

      <div className="pv-steps-wrap">
        <div className="pv-steps">
          {steps.map((s, i) => (
            <div className="pv-step" key={s.title}>
              <span className="pv-step-num">{i + 1}</span>
              <div>
                <b>{s.title}</b>
                <small>{s.text}</small>
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="pv-circuits">
        <div className="pv-wrap">
          <div className="pv-head">
            <div>
              <span className="pv-eyebrow">CURATED YATRA ITINERARIES</span>
              <h2>Featured Sacred Pilgrimage Circuits</h2>
              <p>
                Creating meaningful spiritual journeys across Nepal through
                traditional parikramas, authentic puja rituals, comfortable
                stays, and smooth local travel.
              </p>
            </div>

            <div className="pv-tabs">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  className={tab === t.key ? "active" : ""}
                  onClick={() => setTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pv-circuit-list">
            {visible.map((c) => (
              <article className="pv-circuit" key={c.id}>
                <div className="pv-circuit-left">
                  <div className="pv-circuit-img">
                    <Img src={c.image} alt={c.name} />
                  </div>
                  <div className="pv-circuit-cap">
                    <span>{c.meta}</span>
                    <span>{c.nights}</span>
                  </div>
                </div>

                <div className="pv-circuit-right">
                  <div className="pv-circuit-top">
                    <h3>{c.name}</h3>
                    <b>{c.price}</b>
                  </div>

                  <div className="pv-stats">
                    <div><small>TRIP DIFFICULTY</small><b>{c.difficulty}</b></div>
                    <div><small>MAX. ALTITUDE</small><b>{c.altitude}</b></div>
                    <div><small>TRIP DURATION</small><b>{c.duration}</b></div>
                    <div><small>GROUP SIZE</small><b>{c.group}</b></div>
                  </div>

                  <p className="pv-circuit-text">{c.text}</p>

                  <ul className="pv-days">
                    {c.days.map((d) => (
                      <li key={d.d}>
                        <span><b>{d.d}</b> {d.t}</span>
                        <em>{d.p}</em>
                      </li>
                    ))}
                  </ul>

                  <div className="pv-circuit-actions">
                    <Link to={`/circuit/${c.id}`} className="pv-btn-dark">
                      View Full Day-by-Day Itinerary
                    </Link>
                    <Link to={`/circuit/${c.id}#book`} className="pv-book">
                      Book This Tour <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pv-planner" id="pv-planner">
        <div className="pv-wrap">
          <div className="pv-head single">
            <div>
              <span className="pv-eyebrow">PERSONALIZED YATRA ARCHITECTURE</span>
              <h2>Create Your Sacred Itinerary</h2>
              <p>
                Configure a reverent itinerary tailored to your lineage
                traditions, physical pacing, elderly care, and planetary
                alignments.
              </p>
            </div>
          </div>

          <div className="pv-planner-grid">
            <div className="pv-planner-left">
              <div className="pv-panel">
                <div className="pv-panel-head">
                  <span>1</span>
                  <div>
                    <h4>Choose your spiritual path</h4>
                    <small>Select your primary philosophical foundation</small>
                  </div>
                </div>
                <div className="pv-opts two">
                  {paths.map((p) => (
                    <button
                      key={p.key}
                      className={path === p.key ? "pv-opt selected" : "pv-opt"}
                      onClick={() => setPath(p.key)}
                    >
                      <b>{p.name}</b>
                      <small>{p.text}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pv-panel">
                <div className="pv-panel-head">
                  <span>2</span>
                  <div>
                    <h4>Comfort and dietary needs</h4>
                    <small>Ensure comfort and strict adherence to vows.</small>
                  </div>
                </div>
                <div className="pv-opts two">
                  {comforts.map((c) => (
                    <label
                      key={c.key}
                      className={comfort.includes(c.key) ? "pv-opt check selected" : "pv-opt check"}
                    >
                      <input
                        type="checkbox"
                        checked={comfort.includes(c.key)}
                        onChange={() => toggle(comfort, setComfort, c.key)}
                      />
                      <span>
                        <b>{c.name}</b>
                        <small>{c.text}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pv-panel">
                <div className="pv-panel-head">
                  <span>3</span>
                  <div>
                    <h4>Best time to travel</h4>
                    <small>Synchronize with lunar and solar calibers</small>
                  </div>
                </div>
                <div className="pv-opts three">
                  {times.map((t) => (
                    <label
                      key={t.key}
                      className={time.includes(t.key) ? "pv-opt check selected" : "pv-opt check"}
                    >
                      <input
                        type="checkbox"
                        checked={time.includes(t.key)}
                        onChange={() => toggle(time, setTime, t.key)}
                      />
                      <span><b>{t.name}</b></span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <aside className="pv-summary">
              <span className="pv-summary-eyebrow">YOUR TRIP SUMMARY</span>
              <h3>{selectedPath.name}</h3>
              <p>Your plan updates as you choose</p>

              <dl>
                <div><dt>Destinations:</dt><dd>{selectedPath.dest}</dd></div>
                <div><dt>Tithi Alignment:</dt><dd>{tithi.join(", ") || "Flexible dates"}</dd></div>
                <div><dt>Provisions:</dt><dd>{provisions.join(", ") || "None selected"}</dd></div>
                <div>
                  <dt>Permit Status:</dt>
                  <dd className="ok"><CheckCircle2 size={14} /> Pre-verified &amp; Ready</dd>
                </div>
              </dl>

              <button className="pv-gold" onClick={downloadPlan}>Download Trip Plan</button>
              <Link to="/guides" className="pv-outline">Connect with Certified Pujari</Link>
            </aside>
          </div>
        </div>
      </section>

      <section className="pv-conduct">
        <div className="pv-wrap">
          <div className="pv-conduct-head">
            <div>
              <span className="pv-eyebrow light">SACRED CODE OF CONDUCT</span>
              <h2>Travel Mindfully, Respect The Places</h2>
            </div>
            <span className="pv-conduct-badge">
              <ShieldCheck size={14} /> Strict Dharma Observance Mandatory across Sanctums
            </span>
          </div>

          <div className="pv-conduct-grid">
            {conduct.map((c) => {
              const Icon = c.icon;
              return (
                <div className="pv-conduct-card" key={c.title}>
                  <div className="pv-conduct-icon"><Icon size={20} /></div>
                  <h4>{c.title}</h4>
                  <p>{c.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="pv-faq">
        <div className="pv-faq-inner">
          <div className="pv-faq-head">
            <span className="pv-eyebrow">FREQUENTLY ASKED QUESTIONS</span>
            <h2>Essential Pilgrimage Clarifications</h2>
            <p>
              Direct clarifications verified by Nepal&rsquo;s temple trusts,
              hereditary Rajopadhyaya councils, and conservation authorities.
            </p>
          </div>

          <div className="pv-faq-list">
            {faqs.map((f, i) => (
              <div className={openFaq === i ? "pv-faq-item open" : "pv-faq-item"} key={f.q}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i}>
                  <span>{f.q}</span>
                  <i><ChevronDown size={16} /></i>
                </button>
                {openFaq === i && <p>{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default PlanVisits;