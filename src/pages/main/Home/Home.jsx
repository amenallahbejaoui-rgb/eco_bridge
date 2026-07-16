import "./Home.css";

export default function Home() {
  return (
    <div className="home-container">
      {/* ════ HERO ════ */}
      <section id="hero">
        <div className="hero-bg"></div>
        <div className="hero-ov"></div>
        <div className="hero-grain"></div>
        <div className="orb o1"></div>
        <div className="orb o2"></div>
        <div className="hero-content">
          <div className="hero-badge">
            <span class="bdot"></span>IEEE Initiative · Egypt &amp; Tunisia
          </div>
          <h1>Every meal <em>saved</em><br />is a life <em>nourished</em></h1>
          <p className="hero-desc">
            EcoBridge connects restaurants and households with food surplus to
            charitable organizations — reducing waste and fighting hunger,
            together.
          </p>
        </div>
        <a href="#how" className="scroll-cue">
          <span>Discover</span>
          <div className="scroll-arr">↓</div>
        </a>
      </section>

      {/* ════ SPONSORS ════ */}
      <section id="sponsors" style={{ padding: "4rem 5vw", background: "var(--wh)", textAlign: "center" }}>
        <p className="stag reveal in">Our Partners</p>
        <h2 className="reveal in">Supported by the <em style={{ fontStyle: "italic", color: "var(--gl)" }}>Best</em></h2>
        <div className="sponsors-grid reveal in"
          style={{ display: "flex", justifyContent: "center", gap: "3rem", flexWrap: "wrap", marginTop: "2rem" }}>
          <div className="sponsor-card"
            style={{ padding: "1.5rem 2rem", background: "#fff", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontWeight: "600", color: "var(--gd)", fontSize: "1.2rem", minWidth: "200px" }}>
            <span style={{ fontSize: "2.5rem", marginBottom: "0.5rem", color: "var(--gl)" }}>🚀</span>
            TechCorp
          </div>
          <div className="sponsor-card"
            style={{ padding: "1.5rem 2rem", background: "#fff", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontWeight: "600", color: "var(--gd)", fontSize: "1.2rem", minWidth: "200px" }}>
            <span style={{ fontSize: "2.5rem", marginBottom: "0.5rem", color: "var(--gm)" }}>🌍</span>
            EcoFoundation
          </div>
          <div className="sponsor-card"
            style={{ padding: "1.5rem 2rem", background: "#fff", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontWeight: "600", color: "var(--gd)", fontSize: "1.2rem", minWidth: "200px" }}>
            <span style={{ fontSize: "2.5rem", marginBottom: "0.5rem", color: "var(--gl)" }}>🤝</span>
            HelpingHands
          </div>
        </div>
      </section>
    </div>
  );
}
