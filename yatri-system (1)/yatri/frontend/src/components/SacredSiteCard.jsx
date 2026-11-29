import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function SacredSiteCard({ site }) {
  return (
    <Link to={`/site/${site.id}`} className="site-card">

      <div className="site-image">
        <img src={site.image} alt={site.name} />

        <span className="site-tag">
          {site.category}
        </span>
      </div>

      <div className="site-content">

        <div className="location">
          {site.location}
        </div>

        <h3>{site.name}</h3>

        <p>{site.description}</p>

        <div className="card-link">
          Explore Site
          <ArrowUpRight size={17} />
        </div>

      </div>

    </Link>
  );
}

export default SacredSiteCard;