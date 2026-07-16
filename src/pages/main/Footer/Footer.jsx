import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <>
      {/* ════ CTA ════ */}
      <section id="cta">
        <h2 className="reveal in">Ready to make a <em>difference</em>?</h2>
        <p className="ctasub reveal in">
          Join EcoBridge as a donor, charitable organization or volunteer. Every
          action counts. Every meal saved is an act of solidarity.
        </p>
        <div className="ctabtns reveal in">
          <Link to="/register" className="btn bc1">🌱 Create a Free Account</Link>
          <a href="#how" className="btn bc2">Learn More</a>
        </div>
      </section>

      {/* ════ FOOTER ════ */}
      <footer>
        <div className="fb-brand">
          <Link to="/" className="logo" style={{ textDecoration: "none", marginBottom: "0.5rem", display: "flex" }}>
            <img src="/assets/EcoBridgeLogo.png" alt="EcoBridge Logo" style={{ height: "120px", width: "auto", objectFit: "contain" }} />
          </Link>
          <p>
            Food surplus management platform connecting donors, charitable
            organizations and volunteers for lasting social and environmental
            impact.
          </p>
          <div className="fbadges">
            <span className="fbadge">IEEE Backend Beni Suef</span>
            <span className="fbadge">IEEE CS ENSIT SB Chapter</span>
            <span className="fbadge">SIGHT Group Tunisia</span>
          </div>
        </div>
        <div className="fc">
          <h4>Navigation</h4>
          <ul>
            <li><a href="#how">How It Works</a></li>
            <li><a href="#roles">Who It's For</a></li>
            <li><a href="#lc">Donation Lifecycle</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#reviews">Reviews</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </div>

        <div className="fc">
          <h4>SDGs &amp; Project</h4>
          <ul>
            <li>SDG 2 — Zero Hunger</li>
            <li>SDG 12 — Responsible Consumption</li>
            <li>About EcoBridge</li>
            <li>IEEE Egypt Section</li>
            <li>IEEE Tunisia Section</li>
          </ul>
        </div>
      </footer>
      <div className="fbar">
        <span>© 2025 EcoBridge · IEEE Backend Beni Suef × IEEE CS ENSIT SB Chapter (Tunisia Section)</span>
        <span>Version 1.0 · Mar 25 – Apr 10 2025</span>
      </div>
    </>
  );
}

