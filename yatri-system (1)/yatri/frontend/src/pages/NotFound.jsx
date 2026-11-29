import { Link } from "react-router-dom";
export default function NotFound() {
  return (
    <div className="x-auth"><div className="x-auth-card" style={{ textAlign: "center" }}>
      <h1 style={{ fontSize: 54 }}>404</h1>
      <p>This path has not been walked yet. The page you are looking for does not exist.</p>
      <div className="x-row" style={{ justifyContent: "center" }}><Link className="x-btn" to="/">Back to Home</Link><Link className="x-btn ghost" to="/explore-sites">Explore Sites</Link></div>
    </div></div>
  );
}
