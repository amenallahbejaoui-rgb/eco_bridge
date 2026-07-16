import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { getRoleName } from "../services/authSession";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  const token = useAuthStore((s) => s.token);
  const roleId = useAuthStore((s) => s.roleId);
  const fullName = useAuthStore((s) => s.fullName);
  const logout = useAuthStore((s) => s.logout);
  const isLoggedIn = Boolean(token);
  const currentRole = getRoleName(roleId)?.toLowerCase();

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    const handleScroll = () => {
      // Toggle solid navbar background based on scroll height
      if (window.scrollY > 80) {
        setSolid(true);
      } else {
        setSolid(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on path changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const toggleMenu = () => setMenuOpen(!menuOpen);

  const isLandingPage = location.pathname === "/";

  // Determine Nav Links based on session
  const renderNavLinks = () => {
    if (!isLoggedIn) {
      return (
        <>
          <li><a href="/#map">Map</a></li>
          <li><a href="/#how">How It Works</a></li>
          <li><a href="/#roles">Who It's For</a></li>
          <li><a href="/#about">About</a></li>
          <li><a href="/#reviews">Reviews</a></li>
          <li><a href="/#contact">Contact</a></li>
        </>
      );
    }

    // Role-specific links
    switch (Number(roleId)) {
      case 1: // Admin
        return (
          <>
            <li><Link to="/admin/dashboard" className={location.pathname === "/admin/dashboard" ? "active" : ""}>Dashboard</Link></li>
            <li><Link to="/admin/users" className={location.pathname === "/admin/users" ? "active" : ""}>Users</Link></li>
            <li><Link to="/admin/donations" className={location.pathname === "/admin/donations" ? "active" : ""}>Donations</Link></li>
            <li><Link to="/admin/assignments" className={location.pathname === "/admin/assignments" ? "active" : ""}>Assignments</Link></li>
          </>
        );
      case 2: // Donor
        return (
          <>
            <li><Link to="/donor" className={location.pathname === "/donor" ? "active" : ""}>Dashboard</Link></li>
            <li><Link to="/donor/donations" className={location.pathname.startsWith("/donor/donations") ? "active" : ""}>Donations</Link></li>
            <li><Link to="/donor/create" className={location.pathname === "/donor/create" ? "active" : ""}>Create Donation</Link></li>
          </>
        );
      case 3: // Charity
        return (
          <>
            <li><Link to="/charity" className={location.pathname === "/charity" ? "active" : ""}>Dashboard</Link></li>
            <li><Link to="/charity/browse" className={location.pathname === "/charity/browse" ? "active" : ""}>Browse Donations</Link></li>
            <li><Link to="/charity/donations" className={location.pathname === "/charity/donations" ? "active" : ""}>Accepted Donations</Link></li>
          </>
        );
      case 4: // Volunteer
        return (
          <>
            <li><Link to="/volunteer" className={location.pathname === "/volunteer" ? "active" : ""}>Dashboard</Link></li>
            <li><Link to="/volunteer/missions" className={location.pathname.startsWith("/volunteer/missions") ? "active" : ""}>My Missions</Link></li>
          </>
        );
      default:
        return <li><Link to="/">Home</Link></li>;
    }
  };

  const getRoleBadgeClass = () => {
    switch (Number(roleId)) {
      case 1: return "role-admin";
      case 2: return "role-donor";
      case 3: return "role-charity";
      case 4: return "role-volunteer";
      default: return "";
    }
  };

  const getSpaceLink = () => {
    switch (Number(roleId)) {
      case 1: return "/admin/dashboard";
      case 2: return "/donor";
      case 3: return "/charity";
      case 4: return "/volunteer";
      default: return "/";
    }
  };

  return (
    <nav id="nav" className={solid || !isLandingPage ? "solid" : ""}>
      <Link to="/" className="logo">
        <img
          src="/assets/EcoBridgeLogo.png"
          alt="EcoBridge Logo"
          style={{ height: "110px", width: "auto", objectFit: "contain" }}
        />
      </Link>

      <ul
        className="nav-links"
        style={
          menuOpen
            ? {
                display: "flex",
                flexDirection: "column",
                position: "fixed",
                top: "72px",
                left: 0,
                right: 0,
                background: "rgba(253, 246, 227, 0.97)",
                padding: "1.5rem 5vw",
                gap: "1.2rem",
                borderBottom: "1px solid rgba(244, 166, 35, 0.14)",
                backdropFilter: "blur(14px)",
                zIndex: 199,
              }
            : {}
        }
      >
        {renderNavLinks()}
      </ul>

      <div className="nav-btns">
        {isLoggedIn ? (
          <>
            <div className={`nav-role-badge ${getRoleBadgeClass()}`}>
              <i className={Number(roleId) === 1 ? "fas fa-shield-alt" : Number(roleId) === 4 ? "fas fa-hands-helping" : "fas fa-user"}></i>{" "}
              {getRoleName(roleId) || "User"}
            </div>
            
            {/* Direct Profile Access for members */}
            <Link to="/profile" className="btn-nav-profile">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="7" r="4" />
                <path d="M5.5 21a7.5 7.5 0 0 1 13 0" />
              </svg>
              Profile
            </Link>

            {/* Back to Space Button if currently viewing public home page */}
            {isLandingPage && (
              <Link to={getSpaceLink()} className="btn btn-solid">
                Actor Space
              </Link>
            )}

            <button onClick={handleLogout} className="btn-nav-logout" style={{ border: "none", background: "none" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost auth-btn">Log In</Link>
            <Link to="/register" className="btn btn-solid auth-btn">Register</Link>
          </>
        )}
      </div>

      <button className="burger" onClick={toggleMenu} aria-label="Menu">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </nav>
  );
}