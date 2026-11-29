import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useApp, homeFor } from "../context/AppContext";

const links = [
  { name: "Home", path: "/" },
  { name: "Plan your visits", path: "/plan-visits" },
  { name: "Explore Sites", path: "/explore-sites" },
  { name: "Community", path: "/community" },
  { name: "Guides", path: "/guides" },
  { name: "About us", path: "/about" },
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useApp();
  const close = () => setOpen(false);

  return (
    <header className="navbar">
      <div className="container nav-container">
        <Link to="/" className="logo" onClick={close}>
          <span className="om">ॐ</span>
          <div>
            <strong>MOKSHA YATRA</strong>
            <small>NEPAL</small>
          </div>
        </Link>

        <nav className={open ? "nav-links mobile-open" : "nav-links"}>
          {links.map((link) => (
            <NavLink key={link.path} to={link.path} end={link.path === "/"} onClick={close}>
              {link.name}
            </NavLink>
          ))}
          <Link to={user ? homeFor(user.role) : "/login"} className="login-btn" onClick={close}>
            {user ? "Dashboard" : "Login"}
          </Link>
        </nav>

        <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

export default Navbar;
