import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";

function Hero() {
  return (
    <section className="hero">

      <div className="hero-overlay"></div>

      <div className="container hero-content">

        <div className="hero-badge">
          <span>ॐ</span>
          DIGITAL RELIGIOUS & CULTURAL TOURISM NEPAL
        </div>

        <h1>
          Discover Nepal's
          <br />
          <span>Sacred Journeys</span>
        </h1>

        <p>
          Journey through Nepal's timeless spiritual landscapes,
          discover places of devotion and cultural significance,
          and make every pilgrimage more accessible and meaningful.
        </p>

        <div className="hero-buttons">

          <Link to="/plan-visits" className="primary-btn">
            Plan Your Pilgrimage
            <ArrowRight size={18} />
          </Link>

          <Link to="/explore-sites" className="secondary-btn">
            <MapPin size={18} />
            Explore Sacred Sites
          </Link>

        </div>

        <div className="hero-stats">

          <div>
            <strong>248+</strong>
            <span>Sacred Sites</span>
          </div>

          <div>
            <strong>7</strong>
            <span>Provinces</span>
          </div>

          <div>
            <strong>15,000+</strong>
            <span>Daily Yatris</span>
          </div>

          <div>
            <strong>340+</strong>
            <span>Verified Guides</span>
          </div>

        </div>

      </div>
    </section>
  );
}

export default Hero;