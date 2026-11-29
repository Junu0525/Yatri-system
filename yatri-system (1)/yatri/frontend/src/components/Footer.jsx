import { Link } from "react-router-dom";
import { Landmark, BookOpen } from "lucide-react";
import {
  FaFacebook,
  FaInstagram,
  FaWhatsapp,
  FaTwitter,
  FaGlobe,
  FaViber,
} from "react-icons/fa";
import "./Footer.css";

const columns = [
  {
    title: "Devotee Services",
    links: [
      { name: "Certified Pilgrimage Guides", to: "/guides" },
      { name: "List Your Temple / Site", to: "/register?type=manager" },
      { name: "Ritual Aarti Scheduling", to: "/live" },
      { name: "Prasad Seva Dispatch", to: "/prasad" },
      { name: "Devotee Sangha & Circles", to: "/community" },
      { name: "Dharmashala Reservations", to: "/dharmashala" },
    ],
  },
  {
    title: "Sacred Circuits",
    links: [
      { name: "Char Dham Nepal", to: "/circuit/char-dham" },
      { name: "Muktinath Tour package", to: "/circuit/muktinath" },
      { name: "Lumbini Buddhist Circuit", to: "/circuit/lumbini" },
      { name: "Pashupatinath temple", to: "/site/pashupatinath" },
      { name: "Janakpur religious tour", to: "/circuit/janakpur" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About us", to: "/about" },
      { name: "Festival Calendar", to: "/festivals" },
      { name: "FAQS", to: "/faq" },
      { name: "Terms of Service", to: "/terms" },
      { name: "Privacy Policy", to: "/privacy" },
      { name: "Help center", to: "/help" },
    ],
  },
];

const socials = [
  { icon: FaFacebook, label: "Facebook", href: "#" },
  { icon: FaInstagram, label: "Instagram", href: "#" },
  { icon: FaWhatsapp, label: "WhatsApp", href: "#" },
  { icon: FaTwitter, label: "Twitter", href: "#" },
  { icon: FaGlobe, label: "Website", href: "#" },
  { icon: FaViber, label: "Viber", href: "#" },
];

function Footer() {
  return (
    <footer className="ft">
      <div className="ft-skyline" aria-hidden="true"></div>

      <div className="ft-main">
        <div className="ft-grid">
          <div className="ft-brand">
            <Link to="/" className="ft-logo">
              <span className="ft-logo-icon">
                <Landmark size={16} />
              </span>
              <span>
                <strong>Digital Religious Tourism</strong>
                <small>Discover, Plan, Travel</small>
              </span>
            </Link>

            <p>
              Administered with Nepal Sacred Sanctuaries bylaws and national
              heritage conservation councils..
            </p>

            <h6>Connect with us:</h6>
            <div className="ft-social">
              {socials.map((s) => {
                const Icon = s.icon;
                return (
                  <a key={s.label} href={s.href} aria-label={s.label}>
                    <Icon size={20} />
                  </a>
                );
              })}
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h5>{col.title}</h5>
              <ul>
                {col.links.map((l) => (
                  <li key={l.name}>
                    <Link to={l.to}>{l.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="ft-bottom">
          <span>
            <BookOpen size={13} /> &copy; 2026 Nepal Sacred Journeys Portal. All
            sacred rights reserved.
          </span>
          <div>
            <Link to="/cookies">Cookies Policy</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of services</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;